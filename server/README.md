# server

## Purpose
The `server` directory houses the Node.js/Express REST API backend and Socket.IO real-time server powering the Talentflow platform. It manages authentication, recruitment workflows, AI-assisted candidate evaluation, employee collaboration, and MongoDB database persistence.

## Contents
- `app.js`: Express application initialization, CORS configuration, JSON body parsing, static upload serving, and route mounting.
- `server.js`: Server entrypoint that boots the HTTP server, initializes Socket.IO real-time event listeners, and establishes the MongoDB database connection.
- `config/`: Database and JWT configuration modules.
- `controllers/`: Request handler controllers orchestrating business logic and database operations.
- `middleware/`: JWT verification, role-based access control, and file upload middlewares.
- `models/`: Mongoose schema definitions for all 18 database collections.
- `routes/`: Express router modules defining API endpoint contracts.
- `services/`: Specialized domain services (AI extraction, matching engine, document parsing, analytics, notifications).
- `utils/`: Common utilities including database seed scripts and URL validators.
- `uploads/`: Local storage directory for user resumes, avatars, and collaborative project attachments.
- `scripts/`: Operational utilities for database backups, test suites, and schema verifications.

## How It Works
`server.js` initializes the Express application from `app.js`, binds it to an HTTP listener, and connects to MongoDB. Socket.IO attaches to the same HTTP server to facilitate real-time chat, task notifications, and team updates. Incoming HTTP requests pass through authentication and role-guard middlewares before hitting controllers, which query Mongoose models and return standardized JSON responses.

## Important Notes
- Default API port is `5000`.
- Startup automatic data seeding has been disabled in `app.js` to preserve production and real user data. Seeding is only run explicitly via `npm run seed`.
- Run tests via `npm test` (`node scripts/test_auth_phase5.js`).
