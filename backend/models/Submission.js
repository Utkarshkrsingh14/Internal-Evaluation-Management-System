const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['PENDING', 'EVALUATED'], default: 'PENDING' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);