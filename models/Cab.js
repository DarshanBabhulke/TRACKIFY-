const mongoose = require('mongoose');

const CabSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a cab name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  type: {
    type: String,
    required: [true, 'Please specify cab type'],
    enum: [
      'Sedan',
      'SUV',
      'Minivan',
      'Luxury',
      'Three Wheeler',
      'Two Wheeler',
      'Ace',
      'Tata 407'
    ]
  },
  image: {
    type: String,
    required: [true, 'Please add an image URL']
  },
  pricePerKm: {
    type: Number,
    required: [true, 'Please add price per kilometer']
  },
  baseFare: {
    type: Number,
    required: [true, 'Please add base fare']
  },
  capacity: {
    type: Number,
    required: [true, 'Please specify passenger/load capacity']
  },
  size: {
    type: String,
    default: 'Standard'
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  fareDetails: {
    type: String,
    required: [true, 'Please add fare details']
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  features: {
    type: [String],
    default: []
  },
  ratings: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5'],
    default: 4.5
  },
  // Reference to currently assigned driver (if applicable)
  currentDriver: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Cab', CabSchema); 