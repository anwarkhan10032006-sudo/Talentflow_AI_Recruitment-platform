const express = require('express');
const router = express.Router();
const {
  getMessages,
  sendMessage,
  markAsRead,
  submitRequestedDocument,
  getUnreadCount,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/unread-count', protect, getUnreadCount);
router.get('/application/:applicationId', protect, getMessages);
router.post('/application/:applicationId', protect, sendMessage);
router.put('/read/:applicationId', protect, markAsRead);
router.post('/document-submit/:messageId', protect, submitRequestedDocument);

module.exports = router;
