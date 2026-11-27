# pages

## Purpose
The `pages` directory organizes all routed React page components across authentication flows, the three stakeholder portals, and the internal UI showcase.

## Contents
- `auth/`: Authentication screens (`LoginPage.jsx`, `RegisterPage.jsx`).
- `candidate/`: Job discovery, application management, saved jobs, resume intelligence, and profile views (6 pages).
- `recruiter/`: Hiring overview, candidate evaluation, open positions, interviews, analytics reports, organization setup, and recruiter settings (9 pages).
- `employee/`: Employee overview, career development, learning hub, team workspace, profile, and resume views (6 pages).
- `DesignSystemShowcase.jsx`: Interactive component and design-token styleguide reachable at `/design-system`.

## How It Works
`client/src/App.jsx` maps React Router routes directly to components inside these folders. Portal pages fetch and mutate live data via `client/src/services/` modules and surface notifications via `useToast()`.

## Important Notes
- Legacy dashboard stubs and the public marketing `landing/` page were previously removed so unauthenticated users enter directly at `/login`.
- `/design-system` remains accessible as a standalone UI reference preview using static showcase sample values.
