const AuditLog = require('../models/AuditLog');

exports.listAudit = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().populate('user', 'name role').sort('-createdAt').limit(200);
    res.json(logs);
  } catch (err) {
    next(err);
  }
};