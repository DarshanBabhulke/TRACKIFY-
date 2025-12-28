const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  processPayment,
  getPaymentStatus,
  getAllPayments,
  getPaymentsByUser,
  refundPayment
} = require('../controllers/payment.controller');

const { protect, authorize } = require('../middleware/auth');

// Use protect middleware for all payment routes
router.use(protect);

// Process a payment
router.post(
  '/process',
  [
    body('bookingId', 'Booking ID is required').not().isEmpty(),
    body('amount', 'Amount is required').isNumeric(),
    body('paymentMethod', 'Payment method is required').isIn(['cash', 'card', 'upi'])
  ],
  processPayment
);

// Get payment status
router.get(
  '/status/:bookingId',
  getPaymentStatus
);

// Get all payments (admin only)
router.get(
  '/',
  authorize('admin'),
  getAllPayments
);

// Get payments by user
router.get(
  '/user',
  getPaymentsByUser
);

// Process a refund
router.post(
  '/refund',
  [
    body('bookingId', 'Booking ID is required').not().isEmpty(),
    body('reason', 'Reason is required').not().isEmpty()
  ],
  authorize('admin'),
  refundPayment
);

module.exports = router; 