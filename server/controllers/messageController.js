const Message = require('../models/Message');
const Application = require('../models/Application');

/**
 * GET /api/messages/application/:applicationId
 * Get conversation history for a specific application
 */
const getMessages = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    // Verify participant
    const userId = req.user._id.toString();
    const isCandidate = application.candidate.toString() === userId;
    const isRecruiter = application.recruiter.toString() === userId;

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ success: false, message: 'Access denied to this conversation.' });
    }

    const messages = await Message.find({ application: applicationId })
      .populate('sender', 'fullName avatar email')
      .sort({ createdAt: 1 });

    // Mark messages sent to current user as read
    await Message.updateMany(
      { application: applicationId, recipient: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/messages/application/:applicationId
 * Send message in conversation (broadcasts via Socket.IO if available)
 */
const sendMessage = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { content, type = 'text', documentRequest } = req.body;

    if (!content && type === 'text') {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty.' });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const userId = req.user._id.toString();
    const isCandidate = application.candidate.toString() === userId;
    const isRecruiter = application.recruiter.toString() === userId;

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const recipientId = isCandidate ? application.recruiter : application.candidate;
    const senderRole = isCandidate ? 'candidate' : 'recruiter';

    const message = new Message({
      application: applicationId,
      sender: req.user._id,
      recipient: recipientId,
      senderRole,
      content: content || (type === 'document_request' ? `Document Request: ${documentRequest?.documentType}` : ''),
      type,
      documentRequest: type === 'document_request' ? documentRequest : undefined,
    });

    await message.save();
    await message.populate('sender', 'fullName avatar email');

    // Emit Socket.IO event if io is bound to app
    const io = req.app.get('io');
    if (io) {
      const msgData = message.toObject ? message.toObject() : message;
      // Emit receive_message with applicationId for room subscribers
      io.to(applicationId.toString()).emit('receive_message', { ...msgData, applicationId });
      io.to(recipientId.toString()).emit('message_notification', {
        applicationId,
        senderName: req.user.fullName,
        content: message.content,
      });
    }

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/messages/read/:applicationId
 * Mark conversation as read
 */
const markAsRead = async (req, res) => {
  try {
    const { applicationId } = req.params;
    await Message.updateMany(
      { application: applicationId, recipient: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    return res.status(200).json({ success: true, message: 'Messages marked as read.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/messages/document-submit/:messageId
 * Candidate submits requested document
 */
const submitRequestedDocument = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { fileUrl } = req.body;

    const message = await Message.findById(messageId);
    if (!message || message.type !== 'document_request') {
      return res.status(404).json({ success: false, message: 'Document request message not found.' });
    }

    message.documentRequest.submittedFileUrl = fileUrl || 'https://talentflow.ai/uploads/degree.pdf';
    message.documentRequest.status = 'Submitted';
    message.documentRequest.submittedAt = new Date();
    await message.save();

    return res.status(200).json({
      success: true,
      message: 'Document submitted successfully!',
      documentRequest: message.documentRequest,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/messages/unread-count
 * Returns total unread messages count for logged-in user
 */
const getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });
    return res.status(200).json({ success: true, count });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  markAsRead,
  submitRequestedDocument,
  getUnreadCount,
};
