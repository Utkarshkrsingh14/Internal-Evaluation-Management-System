const mongoose = require('mongoose');
const Evaluation = require('../models/Evaluation');
const Submission = require('../models/Submission');
const AuditLog = require('../models/AuditLog');
const { computeSeal } = require('../utils/seal');

// EVALUATOR: submit score + remarks (only once, final)
exports.submitEvaluation = async (req, res, next) => {
  try {
    const { submissionId, score, remarks } = req.body;
    const num = Number(score);

    if (!mongoose.isValidObjectId(submissionId)) return res.status(400).json({ message: 'Invalid submission id' });
    if (!Number.isFinite(num) || num < 0 || num > 100) return res.status(400).json({ message: 'Score must be between 0 and 100' });
    if (!remarks || !remarks.trim()) return res.status(400).json({ message: 'Remarks are required' });

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    if (String(submission.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: 'This submission is not assigned to you' });
    }

    // Finality: a second submission is rejected
    if (await Evaluation.findOne({ submission: submission._id })) {
      await AuditLog.create({
        action: 'DUPLICATE_SUBMIT_BLOCKED', user: req.user._id, role: req.user.role,
        details: `Tried to re-submit "${submission.title}"`,
      });
      return res.status(409).json({ message: 'Evaluation already submitted and is final' });
    }

    const payload = {
      submission: submission._id,
      evaluator: req.user._id,
      score: num,
      remarks: remarks.trim(),
      submittedAt: new Date(),
    };
    const evaluation = await Evaluation.create({ ...payload, seal: computeSeal(payload) });

    submission.status = 'EVALUATED';
    await submission.save();

    await AuditLog.create({
      action: 'EVALUATION_SUBMITTED', user: req.user._id, role: req.user.role,
      details: `"${submission.title}" scored ${num}`,
    });
    res.status(201).json(evaluation);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Evaluation already submitted and is final' });
    next(err);
  }
};

// ADMIN: all evaluations | EVALUATOR: only their own
exports.getEvaluations = async (req, res, next) => {
  try {
    const filter = req.user.role === 'ADMIN' ? {} : { evaluator: req.user._id };
    const evaluations = await Evaluation.find(filter)
      .populate('submission', 'title description')
      .populate('evaluator', 'name email')
      .sort('-submittedAt');
    res.json(evaluations);
  } catch (err) {
    next(err);
  }
};

exports.getEvaluation = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('submission', 'title description')
      .populate('evaluator', 'name email');
    if (!evaluation) return res.status(404).json({ message: 'Evaluation not found' });
    if (req.user.role === 'EVALUATOR' && String(evaluation.evaluator._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your evaluation' });
    }
    res.json(evaluation);
  } catch (err) {
    next(err);
  }
};

// PUT / PATCH / DELETE: always refused + logged
exports.blockModification = async (req, res, next) => {
  try {
    await AuditLog.create({
      action: 'MODIFY_ATTEMPT_BLOCKED', user: req.user._id, role: req.user.role,
      details: `${req.method} ${req.originalUrl}`,
    });
    res.status(409).json({ message: 'Evaluation is final. It cannot be modified or deleted.' });
  } catch (err) {
    next(err);
  }
};

// ADMIN: recompute every seal and flag mismatches (tampering in the DB)
exports.verifyIntegrity = async (req, res, next) => {
  try {
    const evaluations = await Evaluation.find().lean();
    const results = evaluations.map((e) => ({
      id: e._id,
      valid: computeSeal(e) === e.seal,
    }));
    const tampered = results.filter((r) => !r.valid).length;

    await AuditLog.create({
      action: 'INTEGRITY_CHECK', user: req.user._id, role: req.user.role,
      details: `${results.length} checked, ${tampered} tampered`,
    });
    res.json({ total: results.length, tampered, results });
  } catch (err) {
    next(err);
  }
};