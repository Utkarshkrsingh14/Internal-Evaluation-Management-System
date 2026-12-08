const router = require('express').Router();
const {
  submitEvaluation, getEvaluations, getEvaluation, blockModification, verifyIntegrity,
} = require('../controllers/evaluationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getEvaluations);
router.post('/', authorize('EVALUATOR'), submitEvaluation);
router.get('/verify/all', authorize('ADMIN'), verifyIntegrity); // must be above /:id
router.route('/:id').get(getEvaluation).put(blockModification).patch(blockModification).delete(blockModification);

module.exports = router;