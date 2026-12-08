const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. EVALUATION_SUBMITTED, MODIFY_ATTEMPT_BLOCKED
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);