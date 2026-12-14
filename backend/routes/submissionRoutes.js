const router = require('express').Router();
const { createSubmission, listSubmissions, getSubmission, reassignSubmission } = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(listSubmissions).post(authorize('ADMIN'), createSubmission);
router.get('/:id', getSubmission);
router.patch('/:id/assign', authorize('ADMIN'), reassignSubmission);

module.exports = router;