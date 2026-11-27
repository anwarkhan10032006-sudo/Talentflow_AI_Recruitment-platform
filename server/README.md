# server

## Purpose
The `server` directory contains the entire Node.js / Express backend for Talentflow. It provides a REST API, real-time Socket.IO messaging, AI-powered document processing, ATS matching, and MongoDB persistence for all three portals.

## Contents

| Path | Description |
|---|---|
| `app.js` | Express application assembly: multi-origin CORS, JSON body parser, static `/uploads` serving, 12 `/api/*` route mounts, health check, 404 and global error handlers, and `startServer()`. |
| `server.js` | Entry point — delegates directly to `./app`. |
| `config/db.js` | MongoDB connection using Mongoose. Exits with code 1 if MongoDB is unreachable. |
| `config/jwt.js` | JWT `sign()` and `verify()` helper functions. |
| `controllers/` | 17 controller modules containing all business logic. |
| `middleware/auth.js` | `protect()` (JWT + user load), `authorize()` (role check), `requireRecruiter()` and `requireEmployee()` (portal guards). |
| `models/` | 18 Mongoose schema definitions. |
| `routes/` | 12 Express router files mounted under `/api/*`. |
| `services/` | Modular domain services: `ai/`, `analytics/`, `document/`, `matching/`, `notifications/`, `resume/`. |
| `sockets/` | Modular Socket.IO real-time event handlers, room joining, and team authorization logic. |
| `utils/seedData.js` | Manual seeding utility for initial job data. Only runs via `npm run seed`. |
| `utils/urlValidator.js` | URL sanitization and validation helper. |
| `uploads/` | Multer disk storage: `profiles/` (avatars), `workspace/` (task files), and resume PDFs. |
| `scripts/` | Standalone test suites, audit scripts, DB backup and cleanup utilities. |
| `test_documents/` | Sample PDF and DOCX files for document-pipeline verification. |
| `backup/` | JSON snapshots of all MongoDB collections (created by `backup_database.js`). |
| `nodemon.json` | Nodemon watch configuration for development auto-restart. |

## How It Works

1. `node server.js` loads `./app.js`.
2. `connectDB()` establishes the Mongoose connection. If MongoDB is unavailable, the process exits immediately.
3. Socket.IO is bound to the shared HTTP server and initialized via `initSocketHandlers(io)` in `sockets/index.js`.
4. All REST routes are mounted under `/api/`. Every protected route passes through `protect()` before reaching its controller.
5. AI services call Google Gemini API when `GEMINI_API_KEY` is set; they fall back to local heuristic processing otherwise.

## Important Notes

- **MongoDB is required.** Run MongoDB locally (`mongod`) or provide a valid `MONGODB_URI` (e.g. MongoDB Atlas) in `server/.env`.
- **Seeding is manual.** `npm run seed` runs `utils/seedData.js`. Automatic startup seeding was removed to safeguard live data.
- **Test suite requires a running server.** `npm test` calls `scripts/test_auth_phase5.js`, which makes HTTP requests to `localhost:5000`.
- **File size limits:** Resume uploads max 10 MB; profile photos max 10 MB.
- See the root [`README.md`](../README.md) and [`docs/deployment/README.md`](../docs/deployment/README.md) for full operational guidance.
