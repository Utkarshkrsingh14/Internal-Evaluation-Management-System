const User = require('../models/User');

exports.listEvaluators = async (req, res, next) => {
  try {
    const evaluators = await User.find({ role: 'EVALUATOR' }).select('name email').sort('name');
    res.json(evaluators);
  } catch (err) {
    next(err);
  }
};