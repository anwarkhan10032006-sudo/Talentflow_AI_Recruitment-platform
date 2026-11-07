/**
 * Notification Service
 * Shared real-time Socket.IO dispatch and messaging helper for:
 * 1. Candidate Portal (Application updates, interview invites, recruiter chats)
 * 2. Recruiter Portal (Candidate submissions, interview confirmations)
 * 3. Employee Portal (Career twin milestones, internal opportunities)
 */

function emitToUser(io, userId, event, payload) {
  if (!io || !userId) return false;
  io.to(userId.toString()).emit(event, {
    ...payload,
    timestamp: new Date().toISOString(),
  });
  return true;
}

function emitToConversation(io, conversationId, event, payload) {
  if (!io || !conversationId) return false;
  io.to(conversationId.toString()).emit(event, {
    ...payload,
    timestamp: new Date().toISOString(),
  });
  return true;
}

function broadcastToRoom(io, roomName, event, payload) {
  if (!io || !roomName) return false;
  io.to(roomName).emit(event, {
    ...payload,
    timestamp: new Date().toISOString(),
  });
  return true;
}

function formatNotification(type, title, message, meta = {}) {
  return {
    type,
    title,
    message,
    meta,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

module.exports = {
  emitToUser,
  emitToConversation,
  broadcastToRoom,
  formatNotification,
};
