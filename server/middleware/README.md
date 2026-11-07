# middleware

## Purpose
The `middleware` directory contains Express middleware functions that intercept incoming HTTP requests to enforce authentication, role permissions, and request body validation before requests reach route controllers.

## Contents
- `auth.js`: Exports authentication and authorization guards:
  - `protect`: Verifies JWT Bearer token in the `Authorization` header, decodes user identity, and populates `req.user`.
  - `authorize(...roles)`: Enforces role-based access control (e.g. `'recruiter'`, `'candidate'`, `'employee'`).
  - `requireEmployee`: Verifies that the authenticated user is an active employee (`isEmployee === true`, status `'active'`) bound to an organization.
  - `upload`: Multer configuration specifying file destination, allowed file types (PDF, DOCX, TXT), and maximum file size limits (10MB).

## How It Works
Routes chain middleware before controller handlers. For instance, `router.post('/jobs', protect, authorize('recruiter'), createJob)` first ensures that a valid JWT was provided, then verifies the user is a recruiter, and only then executes `createJob`. If validation fails, the middleware terminates the request immediately with HTTP 401 or HTTP 403.

## Important Notes
- All private API routes MUST include `protect` as their first middleware handler.
- Multer stores uploaded files with unique timestamps and sanitized filenames in `server/uploads/` to prevent collisions.
