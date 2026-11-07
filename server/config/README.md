# config

## Purpose
The `config` directory provides centralized configuration modules for backend infrastructure, specifically MongoDB database connectivity and JSON Web Token (JWT) secret management.

## Contents
- `db.js`: Mongoose connection manager that connects to MongoDB using the `MONGODB_URI` environment variable with fallback to local instance.
- `jwt.js`: Centralized token configuration exporting JWT signing secrets and expiration rules (e.g. 7-day token validity).

## How It Works
`server.js` calls `connectDB()` from `config/db.js` during startup. If the database connection succeeds, a confirmation log is output; on failure, errors are logged and safe retry or exit logic occurs. Controllers import `jwt.js` to sign authentication payloads upon successful user login or registration.

## Important Notes
- Production environments must set `JWT_SECRET` and `MONGODB_URI` in `server/.env`.
- Database reconnection attempts automatically handle transient network disconnections.
