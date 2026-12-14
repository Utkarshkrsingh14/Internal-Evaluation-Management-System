const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  // unique => only ONE evaluation can ever exist per submission
  submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true, unique: true, immutable: true },
  evaluator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  score: { type: Number, required: true, min: 0, max: 100, immutable: true },
  remarks: { type: String, required: true, trim: true, maxlength: 1000, immutable: true },
  submittedAt: { type: Date, required: true, immutable: true },
  seal: { type: String, required: true, immutable: true },
});

const FINAL_MSG = 'Evaluations are final and cannot be modified or deleted';

// Block every update/delete operation at the model level
const BLOCKED = [
  'updateOne', 'updateMany', 'findOneAndUpdate', 'findOneAndReplace',
  'replaceOne', 'deleteOne', 'deleteMany', 'findOneAndDelete',
];
evaluationSchema.pre(BLOCKED, function (next) {
  next(new Error(FINAL_MSG));
});

// Re-saving an existing document is also blocked
evaluationSchema.pre('save', function (next) {
  if (!this.isNew) return next(new Error(FINAL_MSG));
  next();
});

module.exports = mongoose.model('Evaluation', evaluationSchema);