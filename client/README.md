# client

## Purpose
The `client` directory is the React 18 single-page application (SPA) for Talentflow. It delivers three portal-specific interfaces — Candidate Portal, Recruiter Console, and Employee Hub — from a single Vite-powered build.

## Contents

| Path | Description |
|---|---|
| `src/` | All application source code (components, context, layouts, pages, services). |
| `index.html` | Single HTML document that mounts the React root (`<div id="root">`). |
| `vite.config.js` | Vite configuration: dev server on port 5173; dev proxy routes `/api`, `/uploads`, and `/socket.io` to `localhost:5000`. |
| `tailwind.config.js` | Custom Tailwind CSS theme tokens. |
| `postcss.config.js` | PostCSS configuration for Tailwind and Autoprefixer. |
| `package.json` | Client dependencies and npm scripts (`dev`, `build`, `preview`). |
| `dist/` | Production bundle output from `npm run build` (not committed). |

## How It Works

- **Development:** `npm run dev` starts the Vite dev server with HMR on port 5173. All `/api/*`, `/uploads/*`, and `/socket.io/*` requests are proxied to the Express backend on port 5000.
- **Production:** `npm run build` outputs a minified static bundle to `dist/`. Serve `dist/` from any static host (Nginx, Vercel, Netlify) pointing `/api` requests to the production backend.
- The application mounts at `src/main.jsx` → `App.jsx` → React Router route tree.
- The root route (`/`) immediately redirects to `/login`. All portal routes are protected by `ProtectedRoute`.

## Important Notes

- The backend server must be running on port 5000 before the client proxies will work.
- All API communication uses the centralized Axios client in `src/services/api.js`, which automatically attaches the JWT `Authorization` header.
- Authentication state is managed globally by `src/context/AuthContext.jsx` and persisted in `localStorage`.
- See [`src/README.md`](src/README.md) for the detailed source directory breakdown.
