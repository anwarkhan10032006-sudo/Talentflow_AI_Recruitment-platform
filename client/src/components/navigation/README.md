# navigation

## Purpose
The `navigation` directory contains top-level structural components responsible for application-wide orientation, route switching, user session display, and workspace navigation.

## Contents
- `Navbar.jsx`: Top navigation header displaying the Talentflow brand mark, active section breadcrumbs, role indicators, and profile menu shortcuts.
- `Sidebar.jsx`: Collapsible primary navigation rail showing workspace routes, active stage counters, unread notification badges, and portal switcher links.
- `DashboardHeader.jsx`: Compact header bar rendering page titles, contextual subtitle descriptions, quick action triggers, and active user avatars.
- `Footer.jsx`: Bottom branding and copyright footer with system versioning indicators.

## How It Works
`Sidebar.jsx` and `DashboardHeader.jsx` are embedded in the portal layout wrappers (`CandidateLayout`, `RecruiterLayout`, and `EmployeeLayout`). They receive navigation items tailored to the user's current role and render active states using React Router's `NavLink`. The sidebar also provides a seamless switch toggle between Candidate and Employee workspaces for dual-role users.

## Important Notes
- Navigation items dynamically hide restricted routes if an employee has been offboarded or lacks an active organization link.
- Logout actions call `logout()` from `AuthContext`, invalidating JWT state and redirecting to `/login`.
