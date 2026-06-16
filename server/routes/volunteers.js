const router = require('express').Router();
const { getProfile, updateProfile, getMyActivities } = require('../controllers/volunteerController');
const { authenticate } = require('../middleware/auth');

router.get('/profile',    authenticate, getProfile);
router.put('/profile',    authenticate, updateProfile);
router.get('/activities', authenticate, getMyActivities);

module.exports = router;
