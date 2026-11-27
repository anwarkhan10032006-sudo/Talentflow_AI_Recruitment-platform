# middleware

## Purpose
The `middleware` directory contains Express middleware functions for JWT authentication and role/organization authorization checks before requests reach controllers.

## Contents
- `auth.js`: Exports 5 middleware handlers:
  - `protect`: Validates `Authorization: Bearer <token>`, loads the user (excluding `password`), ensures `user.isActive`, and sets `req.user`.
  - `authorize(...allowedRoles)`: Verifies at least one entry in `req.user.roles` matches `allowedRoles`.
  - `optionalAuth`: Attaches `req.user` when a valid token is present without blocking unauthenticated callers.
  - `requireRecruiter`: Ensures `'recruiter'` or `'admin'` role membership and resolves `req.organization` / `req.organizationId` via `Organization`.
  - `requireEmployee`: Ensures `'employee'` or `'admin'` role membership, blocks `employeeProfile.status !== 'Active'` (e.g., `'Inactive'` offboarded users) with `HTTP 403`, and populates `req.organization`, `req.organizationId`, and `req.employeeProfile`.

## How It Works
Protected routers chain `protect` followed by `authorize(...)`, `requireRecruiter`, or `requireEmployee`. Failed checks terminate immediately with `HTTP 401` (missing/invalid token or missing account) or `HTTP 403` (deactivated user, missing role, or inactive employee status).

## Important Notes
- `requireEmployee` allows independently registered employees (`organizationId === null`) to access overview, development, learning, profile, and resume endpoints while attaching organization context when linked.
- Multer file-upload middlewares (resumes, profile photos, workspace attachments) are configured directly in their respective route modules (`resumeRoutes.js`, `candidateOverviewRoutes.js`, `recruiterRoutes.js`, `employeeWorkspaceRoutes.js`), not in `middleware/auth.js`.
