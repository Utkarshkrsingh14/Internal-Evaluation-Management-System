const crypto = require('crypto');

// Creates a tamper-evident HMAC seal from the evaluation's data.
// If anyone edits score/remarks directly in the DB, the seal will no longer match.
exports.computeSeal = ({ submission, evaluator, score, remarks, submittedAt }) => {
  const data = JSON.stringify([
    String(submission),
    String(evaluator),
    Number(score),
    remarks,
    new Date(submittedAt).toISOString(),
  ]);
  return crypto.createHmac('sha256', process.env.SEAL_SECRET).update(data).digest('hex');
};