# config

## Purpose
The `config` directory stores infrastructure configuration helpers for MongoDB connectivity and JWT token signing/verification.

## Contents
- `db.js`: Exports `connectDB()` and `disconnectDB()`, connecting Mongoose to `process.env.MONGODB_URI` (defaulting to `mongodb://127.0.0.1:27017/talentflow`).
- `jwt.js`: Exports `JWT_SECRET`, `JWT_EXPIRES_IN`, `generateToken(payload)`, and `verifyToken(token)`.

## How It Works
`app.js` awaits `connectDB()` before calling `server.listen()`. `connectDB()` configures `serverSelectionTimeoutMS: 2500` and terminates startup via `process.exit(1)` if MongoDB cannot be reached. Auth controllers and middleware call `generateToken` and `verifyToken` from `jwt.js`.

## Important Notes
- `db.js` imports `mongodb-memory-server` only inside `disconnectDB()` cleanup logic and does **not** fall back to an in-memory MongoDB server when `MONGODB_URI` fails.
- Configure `JWT_SECRET`, `JWT_EXPIRES_IN` (defaults to `'7d'`), and `MONGODB_URI` in `server/.env`.
