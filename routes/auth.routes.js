const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword
} = require('../controllers/auth.controller');

const { protect } = require('../middleware/auth');

// Register user
router.post(
  '/register',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    body('phone', 'Please include a valid 10-digit phone number').matches(/^[0-9]{10}$/)
  ],
  register
);

// Login user
router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists()
  ],
  login
);

// Logout user
router.get('/logout', logout);

// Get current logged in user
router.get('/me', protect, getMe);

// Forgot password
router.post(
  '/forgotpassword',
  [
    body('email', 'Please include a valid email').isEmail()
  ],
  forgotPassword
);

// Reset password
router.put(
  '/resetpassword/:resettoken',
  [
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 })
  ],
  resetPassword
);

// Update user details
router.put('/updatedetails', protect, updateDetails);

// Update password
router.put(
  '/updatepassword',
  protect,
  [
    body('currentPassword', 'Current password is required').exists(),
    body('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 })
  ],
  updatePassword
);

module.exports = router; 