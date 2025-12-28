const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getMessages,
  sendMessage,
  getConversation,
  getUserConversations,
  markAsRead
} = require('../controllers/chat.controller');

const { protect } = require('../middleware/auth');

// Use protect middleware for all chat routes
router.use(protect);

// Get all messages for the logged in user
router.get('/messages', getMessages);

// Send a message
router.post(
  '/send',
  [
    body('receiver', 'Receiver ID is required').isMongoId(),
    body('message', 'Message is required').not().isEmpty()
  ],
  sendMessage
);

// Get conversation between two users
router.get(
  '/conversation/:userId',
  getConversation
);

// Get all conversations for a user
router.get(
  '/conversations',
  getUserConversations
);

// Mark messages as read
router.put(
  '/read/:userId',
  markAsRead
);

module.exports = router; 