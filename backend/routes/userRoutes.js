const router = require('express').Router();
const { listEvaluators } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/evaluators', protect, authorize('ADMIN'), listEvaluators);

module.exports = router;