const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  switchRole,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/switch-role', protect, switchRole);
router.post('/switch-role', protect, switchRole);

// Role authorization verification endpoints
router.get('/recruiter-only', protect, authorize('recruiter'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authorized: Recruiter console access granted.',
    user: req.user.toPublicJSON(),
  });
});

router.get('/employee-only', protect, authorize('employee'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authorized: Employee hub access granted.',
    user: req.user.toPublicJSON(),
  });
});

module.exports = router;
