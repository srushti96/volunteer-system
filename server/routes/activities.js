const router = require('express').Router();
const { getAllActivities, createActivity } = require('../controllers/activityController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/',  authenticate, requireAdmin, getAllActivities);
router.post('/', authenticate, requireAdmin, createActivity);

module.exports = router;
