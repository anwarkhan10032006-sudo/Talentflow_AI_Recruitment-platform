# auth

## Purpose
The `auth` directory provides authentication interfaces for logging in and creating accounts across all Talentflow user roles (Candidate, Recruiter, Employee).

## Contents
- `LoginPage.jsx`: Unified login interface with role switching tabs, email/password validation, credential persistence, and direct redirection to the corresponding dashboard.
- `RegisterPage.jsx`: Multi-role registration form supporting Candidate, Recruiter (with company details and employee size), and Employee onboarding.

## How It Works
`LoginPage.jsx` submits credentials to `POST /api/auth/login`. On success, it persists the JWT and user profile in `localStorage` through `AuthContext` and routes the user directly to their respective portal overview. `RegisterPage.jsx` captures role-specific profile fields (such as recruiter organization details or candidate contact info) and invokes `POST /api/auth/register`.

## Important Notes
- All demo shortcuts, mock login buttons, and dummy pre-filled credentials have been completely removed.
- Direct root access (`/`) automatically routes to `/login`.
- Accounts registering as Recruiters are automatically linked to an `Organization` model in MongoDB.
