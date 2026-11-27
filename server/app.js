const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB } = require('./config/db');
const initSocketHandlers = require('./sockets');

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

// ── Multi-Origin CORS Configuration ──────────────────────────────────────────
const rawOrigins = process.env.CLIENT_URL || process.env.CORS_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawOrigins.split(',').map((o) => o.trim());

const corsOriginHandler = (origin, callback) => {
  // Allow non-browser requests (curl, mobile, server-to-server) or matching origins
  if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }
  return callback(new Error(`CORS error: Origin ${origin} not permitted.`));
};

const corsOptions = {
  origin: corsOriginHandler,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// ── Socket.IO Real-Time Messaging & Notifications ────────────────────────────
const io = new Server(server, {
  cors: {
    origin: corsOriginHandler,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Share io instance with Express controllers
app.set('io', io);

// Register modular real-time socket event handlers
initSocketHandlers(io);

// ── Core Middleware ──────────────────────────────────────────────────────────
app.use(cors(corsOptions));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static directory for uploaded resumes & documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'Talentflow AI Recruitment & Talent Management API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ── API Routes Mounts ────────────────────────────────────────────────────────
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

// ── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.message || err);
  const statusCode = err.status || 500;
  const isProd = process.env.NODE_ENV === 'production';
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
    ...(isProd ? {} : { stack: err.stack }),
  });
});

// ── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`
=====================================================
🚀  TALENTFLOW API SERVER LIVE
📍  http://localhost:${PORT}
🔍  Health: http://localhost:${PORT}/api/health
🌐  Client: ${allowedOrigins.join(', ')}
=====================================================
    `);
  });
};

startServer();

module.exports = { app, server };
