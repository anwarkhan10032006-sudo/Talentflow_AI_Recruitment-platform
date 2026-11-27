# src

## Purpose
Root of the React application source tree. Contains all UI logic: component library, global contexts, portal layouts, page-level views, and the API service layer.

## Contents

| Path | Description |
|---|---|
| `App.jsx` | Defines the complete React Router v6 route tree. The root `/` redirects to `/login`. Portal routes are wrapped in `ProtectedRoute` with their required role. |
| `main.jsx` | React DOM entry point — mounts `<App />` into `index.html#root`. |
| `index.css` | Tailwind CSS directives and global custom design tokens. |
| `components/` | Reusable shared UI: navigation shell components and atomic primitives. |
| `context/` | `AuthContext.jsx` and `ThemeContext.jsx` — global state providers. |
| `layouts/` | Portal-specific layout shells (Candidate, Recruiter, Employee, Auth). |
| `pages/` | Page-level route components grouped by portal (`auth/`, `candidate/`, `recruiter/`, `employee/`). |
| `services/` | Axios API client and portal-scoped service helpers. |

## How It Works

The application uses a provider stack at the root:
```
ThemeProvider → ToastProvider → AuthProvider → Router → Routes
```

Protected portal routes use `<ProtectedRoute allowedRoles={['candidate']}>` which reads `user.roles` from `AuthContext`. If the user does not have the required role, they are redirected to `/login`.

## Important Notes

- There is one layout component per portal; each layout renders the sidebar, header, and an `<Outlet />` for page content.
- State is managed locally (`useState`/`useEffect`) within each page. Cross-page state flows only through `AuthContext` (user identity) and `ThemeContext` (colour scheme).
- Real-time Socket.IO connections are opened within individual page components (not globally), attached to relevant rooms, and cleaned up on unmount.
