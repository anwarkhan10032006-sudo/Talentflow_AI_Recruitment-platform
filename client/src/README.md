# src

## Purpose
The `src` directory contains the complete React component hierarchy, routing architecture, state management contexts, styling, and API integration layers for the Talentflow application.

## Contents
- `App.jsx`: Top-level application component configuring React Router routes, authentication boundaries, and role-based route guards.
- `main.jsx`: Application bootstrap file mounting the React DOM root wrapped with `BrowserRouter`, `AuthProvider`, and `ThemeProvider`.
- `index.css`: Global Tailwind CSS imports, base font definitions, and custom scrollbar utility styles.
- `components/`: Reusable navigation components and atomic UI controls.
- `context/`: React context providers managing global authentication (`AuthContext`) and theme preferences (`ThemeContext`).
- `layouts/`: Master scaffold shells for Auth, Candidate, Recruiter, and Employee workspaces.
- `pages/`: Domain-specific view pages organized by role.
- `services/`: HTTP client configurations and typed API request modules.

## How It Works
`main.jsx` initializes the React tree. `App.jsx` evaluates the current URL and authenticates the user against `AuthContext`. If unauthenticated, public routes redirect users to `/login`. Upon authentication, users are directed to their corresponding portal (`/candidate/overview`, `/recruiter/overview`, or `/employee/overview`) wrapped in that role's respective layout shell.

## Important Notes
- Catch-all routes (`*`) and root paths (`/`) redirect seamlessly to `/login`.
- Role verification ensures candidates cannot enter recruiter routes, and employees cannot access features without an active organization link.
