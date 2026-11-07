const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB } = require('./config/db');

// Route imports
const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const savedJobRoutes = require('./routes/savedJobRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const messageRoutes = require('./routes/messageRoutes');
const candidateOverviewRoutes = require('./routes/candidateOverviewRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
const employeeOverviewRoutes = require('./routes/employeeOverviewRoutes');
const employeeDevelopmentRoutes = require('./routes/employeeDevelopmentRoutes');
const employeeLearningRoutes = require('./routes/employeeLearningRoutes');
const employeeWorkspaceRoutes = require('./routes/employeeWorkspaceRoutes');

const app = express();
const server = http.createServer(app);

// ── Socket.IO Real-Time Messaging & Notifications
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Share io instance with Express controllers
app.set('io', io);

io.on('connection', (socket) => {
  // Join application conversation room
  socket.on('join_conversation', (applicationId) => {
    socket.join(applicationId);
  });

  socket.on('leave_conversation', (applicationId) => {
    socket.leave(applicationId);
  });

  // Join individual user room for direct notifications
  socket.on('register_user', (userId) => {
    socket.join(userId);
  });

  socket.on('send_message', (data) => {
    if (data.applicationId) {
      // Broadcast to all other clients in the conversation room (excluding sender)
      socket.to(data.applicationId).emit('receive_message', data);
    }
  });

  // ── Team Workspace Collaboration Rooms (with membership verification)
  socket.on('join_team', async (data) => {
    const teamId = typeof data === 'object' ? data.teamId : data;
    const userId = typeof data === 'object' ? data.userId : null;
    if (!teamId) return;

    if (userId) {
      try {
        const Team = require('./models/Team');
        const team = await Team.findById(teamId);
        if (!team) return;
        const isMember = team.members.some((m) => String(m) === String(userId)) ||
                         String(team.leader) === String(userId);
        if (!isMember) {
          socket.emit('team_error', { message: 'Unauthorized: Non-member access denied to team room.' });
          return;
        }
      } catch (_) {}
    }
    socket.join(`team_${teamId}`);
  });

  socket.on('leave_team', (teamId) => {
    socket.leave(`team_${teamId}`);
  });

  socket.on('send_team_message', (data) => {
    if (data.teamId) {
      socket.to(`team_${data.teamId}`).emit('receive_team_message', data);
    }
  });

  socket.on('disconnect', () => {
    // disconnected
  });
});

// ── Core Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static directory for uploaded resumes & documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'Talentflow AI Recruitment & Talent Management API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  });
});

// ── API Routes Mounts
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/saved-jobs', savedJobRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/candidate', candidateOverviewRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/employee/overview', employeeOverviewRoutes);
app.use('/api/employee/development', employeeDevelopmentRoutes);
app.use('/api/employee/learning', employeeLearningRoutes);
app.use('/api/employee/workspace', employeeWorkspaceRoutes);

// ── 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
});

// ── Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`
=====================================================
🚀  TALENTFLOW API SERVER LIVE
📍  http://localhost:${PORT}
🔍  Health: http://localhost:${PORT}/api/health
🌐  Client: ${process.env.CLIENT_URL || 'http://localhost:5173'}
=====================================================
    `);
  });
};

startServer();
