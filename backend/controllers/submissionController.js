const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Evaluation = require('../models/Evaluation');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// ADMIN: create a submission and assign it to an evaluator
exports.createSubmission = async (req, res, next) => {
  try {
    const { title, description, assignedTo } = req.body;
    if (!title || !assignedTo) return res.status(400).json({ message: 'Title and evaluator are required' });
    if (!mongoose.isValidObjectId(assignedTo)) return res.status(400).json({ message: 'Invalid evaluator id' });

    const evaluator = await User.findOne({ _id: assignedTo, role: 'EVALUATOR' });
    if (!evaluator) return res.status(404).json({ message: 'Evaluator not found' });

    const submission = await Submission.create({
      title, description, assignedTo, createdBy: req.user._id,
    });
    await AuditLog.create({
      action: 'SUBMISSION_ASSIGNED', user: req.user._id, role: req.user.role,
      details: `"${title}" assigned to ${evaluator.name}`,
    });
    res.status(201).json(submission);
  } catch (err) {
    next(err);
  }
};

// ADMIN: all submissions | EVALUATOR: only the ones assigned to them
exports.listSubmissions = async (req, res, next) => {
  try {
    const filter = req.user.role === 'ADMIN' ? {} : { assignedTo: req.user._id };
    const submissions = await Submission.find(filter)
      .populate('assignedTo', 'name email')
      .sort('-createdAt');
    res.json(submissions);
  } catch (err) {
    next(err);
  }
};

// One submission + its evaluation (if already submitted)
exports.getSubmission = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const submission = await Submission.findById(req.params.id).populate('assignedTo', 'name email');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    if (req.user.role === 'EVALUATOR' && String(submission.assignedTo._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'This submission is not assigned to you' });
    }
    const evaluation = await Evaluation.findOne({ submission: submission._id });
    res.json({ submission, evaluation });
  } catch (err) {
    next(err);
  }
};

// ADMIN: reassign (only while still PENDING)
exports.reassignSubmission = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({ message: 'Invalid id' });
    }
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    if (submission.status === 'EVALUATED') {
      return res.status(409).json({ message: 'Already evaluated: assignment is locked' });
    }
    const evaluator = await User.findOne({ _id: assignedTo, role: 'EVALUATOR' });
    if (!evaluator) return res.status(404).json({ message: 'Evaluator not found' });

    submission.assignedTo = evaluator._id;
    await submission.save();
    await AuditLog.create({
      action: 'SUBMISSION_REASSIGNED', user: req.user._id, role: req.user.role,
      details: `"${submission.title}" reassigned to ${evaluator.name}`,
    });
    res.json(submission);
  } catch (err) {
    next(err);
  }
};