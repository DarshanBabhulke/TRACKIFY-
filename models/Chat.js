const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: [true, 'Please add a message'],
    trim: true
  },
  booking: {
    type: mongoose.Schema.ObjectId,
    ref: 'Booking'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create compound index on sender, receiver and createdAt for efficient queries
ChatSchema.index({ sender: 1, receiver: 1, createdAt: -1 });

// Create index on booking for queries related to a specific booking
ChatSchema.index({ booking: 1, createdAt: -1 });

module.exports = mongoose.model('Chat', ChatSchema); 