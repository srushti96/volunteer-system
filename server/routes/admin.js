const router = require('express').Router();
const {
  getDashboardStats,
  getAllVolunteers,
  getVolunteerById,
  updateVolunteerStatus,
  updateVolunteer,
  deleteVolunteer,
} = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(authenticate, requireAdmin);

router.get('/stats',                    getDashboardStats);
router.get('/volunteers',               getAllVolunteers);
router.get('/volunteers/:id',           getVolunteerById);
router.patch('/volunteers/:id/status',  updateVolunteerStatus);
router.put('/volunteers/:id',           updateVolunteer);
router.delete('/volunteers/:id',        deleteVolunteer);

module.exports = router;
