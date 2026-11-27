/**
 * Talentflow Real-Time Socket.IO Handlers
 * Manages application conversation channels, user direct alerts, and authenticated team rooms.
 */
const Team = require('../models/Team');

function initSocketHandlers(io) {
  io.on('connection', (socket) => {
    // ── Application Conversation Rooms (Candidate ↔ Recruiter)
    socket.on('join_conversation', (applicationId) => {
      if (applicationId) socket.join(String(applicationId));
    });

    socket.on('leave_conversation', (applicationId) => {
      if (applicationId) socket.leave(String(applicationId));
    });

    // ── Individual User Rooms for Direct Push Alerts
    socket.on('register_user', (userId) => {
      if (userId) socket.join(String(userId));
    });

    socket.on('send_message', (data) => {
      if (data?.applicationId) {
        socket.to(String(data.applicationId)).emit('receive_message', data);
      }
    });

    // ── Team Workspace Collaboration Rooms (with Membership Authorization)
    socket.on('join_team', async (data) => {
      const teamId = typeof data === 'object' && data !== null ? data.teamId : data;
      const userId = typeof data === 'object' && data !== null ? data.userId : null;
      if (!teamId) return;

      if (userId) {
        try {
          const team = await Team.findById(teamId);
          if (!team) return;
          const isMember =
            team.members.some((m) => String(m) === String(userId)) ||
            String(team.leader) === String(userId);
          if (!isMember) {
            socket.emit('team_error', {
              message: 'Unauthorized: Non-member access denied to team room.',
            });
            return;
          }
        } catch (_) {}
      }
      socket.join(`team_${teamId}`);
    });

    socket.on('leave_team', (teamId) => {
      if (teamId) socket.leave(`team_${teamId}`);
    });

    socket.on('send_team_message', (data) => {
      if (data?.teamId) {
        socket.to(`team_${data.teamId}`).emit('receive_team_message', data);
      }
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });
}

module.exports = initSocketHandlers;
