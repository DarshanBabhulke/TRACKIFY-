const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const BookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    default: () => `PORTER-${uuidv4().substring(0, 8).toUpperCase()}` 
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  cab: {
    type: mongoose.Schema.ObjectId,
    ref: 'Cab',
    required: true
  },
  driver: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  pickupLocation: {
    address: {
      type: String,
      required: [true, 'Please provide pickup address']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  dropoffLocation: {
    address: {
      type: String,
      required: [true, 'Please provide dropoff address']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  tripType: {
    type: String,
    enum: ['one-way', 'round-trip'],
    default: 'one-way'
  },
  distance: {
    type: Number,
    required: [true, 'Please provide estimated distance']
  },
  duration: {
    type: Number, // Duration in minutes
    required: [true, 'Please provide estimated duration']
  },
  fare: {
    baseFare: Number,
    distanceFare: Number,
    tax: Number,
    discount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: [true, 'Please provide total fare']
    }
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi'],
    required: [true, 'Please specify payment method']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  bookingStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  rating: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: Date
  },
  startTime: Date,
  endTime: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Add method to calculate fare
BookingSchema.methods.calculateFare = function(cabDetails) {
  const baseFare = cabDetails.baseFare;
  const distanceFare = this.distance * cabDetails.pricePerKm;
  const subtotal = baseFare + distanceFare;
  const tax = subtotal * 0.05; // 5% tax
  
  this.fare = {
    baseFare,
    distanceFare,
    tax,
    discount: this.fare?.discount || 0,
    total: subtotal + tax - (this.fare?.discount || 0)
  };
  
  return this.fare;
};

module.exports = mongoose.model('Booking', BookingSchema); 