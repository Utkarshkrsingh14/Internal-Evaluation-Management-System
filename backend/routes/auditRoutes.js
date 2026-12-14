const router = require('express').Router();
const { listAudit } = require('../controllers/auditController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('ADMIN'), listAudit);

module.exports = router;