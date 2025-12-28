const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getCabs,
  getCab,
  createCab,
  updateCab,
  deleteCab,
  getNearestCabs,
  getAvailableCabs
} = require('../controllers/cab.controller');

const { protect, authorize } = require('../middleware/auth');

// Get all cabs & create a new cab
router
  .route('/')
  .get(getCabs)
  .post(
    protect,
    authorize('admin'),
    [
      body('name', 'Cab name is required').not().isEmpty(),
      body('type', 'Cab type is required').not().isEmpty(),
      body('pricePerKm', 'Price per kilometer is required').isNumeric(),
      body('baseFare', 'Base fare is required').isNumeric(),
      body('capacity', 'Capacity is required').isNumeric(),
      body('description', 'Description is required').not().isEmpty()
    ],
    createCab
  );

// Get, update and delete cab
router
  .route('/:id')
  .get(getCab)
  .put(protect, authorize('admin'), updateCab)
  .delete(protect, authorize('admin'), deleteCab);

// Get nearest cabs based on location
router.get(
  '/nearest/:lat/:lng/:radius',
  getNearestCabs
);

// Get available cabs
router.get(
  '/available',
  getAvailableCabs
);

module.exports = router; 