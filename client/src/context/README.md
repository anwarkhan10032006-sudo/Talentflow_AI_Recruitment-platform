# context

## Purpose
The `context` directory contains React Context providers that manage application-wide global state, including user authentication, session persistence, active role permissions, and theme settings.

## Contents
- `AuthContext.jsx`: Primary authentication and identity provider managing user tokens, login/logout operations, active role switches, profile updates, and organization binding state.
- `ThemeContext.jsx`: Interface theme provider managing light/dark appearance modes and system preference detection.

## How It Works
`AuthContext` reads the user JWT and stored profile from `localStorage` upon initialization. It validates the active session by dispatching a verification request to `/api/auth/me`. Components access the authentication state via the `useAuth()` custom hook. When credentials change or the user toggles their active role, `AuthContext` updates and triggers safe re-renders across the component tree.

## Important Notes
- No hardcoded demo credentials or bypass credentials exist in `AuthContext`.
- All authentication operations validate against live backend endpoints using signed JWTs.
- Dual-role accounts (e.g. Candidates who become Employees) switch roles cleanly through `setActiveRole()` without requiring re-authentication.
