const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  deleteBooking,
  getUserBookings,
  getDriverBookings,
  completeBooking,
  cancelBooking,
  rateBooking,
  calculateFare
} = require('../controllers/booking.controller');

const { protect, authorize } = require('../middleware/auth');

// Use protect middleware for all booking routes
router.use(protect);

// Get all bookings & create a new booking
router
  .route('/')
  .get(authorize('admin'), getBookings)
  .post(
    [
      body('cab', 'Cab ID is required').isMongoId(),
      body('pickupLocation.address', 'Pickup location address is required').not().isEmpty(),
      body('dropoffLocation.address', 'Dropoff location address is required').not().isEmpty(),
      body('distance', 'Distance is required').isNumeric(),
      body('duration', 'Duration is required').isNumeric(),
      body('fare.total', 'Total fare is required').isNumeric(),
      body('paymentMethod', 'Payment method is required').isIn(['cash', 'card', 'upi'])
    ],
    createBooking
  );

// Get, update and delete booking
router
  .route('/:id')
  .get(getBooking)
  .put(updateBooking)
  .delete(authorize('admin', 'user'), deleteBooking);

// Get bookings for a particular user
router.get('/user/me', getUserBookings);

// Get bookings for a particular driver
router.get('/driver/me', authorize('driver'), getDriverBookings);

// Complete a booking
router.put(
  '/:id/complete',
  authorize('driver', 'admin'),
  completeBooking
);

// Cancel a booking
router.put(
  '/:id/cancel',
  cancelBooking
);

// Rate a completed booking
router.put(
  '/:id/rate',
  [
    body('rating', 'Rating must be between 1 and 5').isInt({ min: 1, max: 5 })
  ],
  rateBooking
);

// Calculate fare for a potential booking
router.post(
  '/calculate-fare',
  [
    body('cabId', 'Cab ID is required').isMongoId(),
    body('distance', 'Distance is required').isNumeric()
  ],
  calculateFare
);

module.exports = router; 