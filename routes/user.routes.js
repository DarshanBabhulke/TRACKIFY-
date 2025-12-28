const express = require('express');
const { check } = require('express-validator');
const router = express.Router();

const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getDrivers,
  updateProfile
} = require('../controllers/user.controller');

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Routes for /api/users
router.route('/')
  .get(protect, authorize('admin'), getUsers)
  .post(
    [
      check('name', 'Name is required').not().isEmpty(),
      check('email', 'Please include a valid email').isEmail(),
      check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
      check('role', 'Role is required').not().isEmpty()
    ],
    protect, 
    authorize('admin'), 
    createUser
  );

// Get all drivers
router.route('/drivers')
  .get(protect, authorize('admin'), getDrivers);

// Update current user profile
router.route('/profile/me')
  .put(protect, updateProfile);

// Routes for /api/users/:id
router.route('/:id')
  .get(protect, authorize('admin'), getUser)
  .put(protect, authorize('admin'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

module.exports = router; 