# navigation

## Purpose
The `navigation` directory contains top-level navigation and chrome components built for the Talentflow design system reference showcase.

## Contents
- `Navbar.jsx`: Sticky top bar with Talentflow brand logo, showcase navigation links (`/design-system`, `/candidate-info`, `/recruiter-info`, `/employee-info`), theme toggle button, and mobile drawer.
- `Sidebar.jsx`: Role-configurable preview sidebar (`role = 'candidate' | 'recruiter' | 'employee'`) displaying sample portal navigation items and a `/design-system` link.
- `DashboardHeader.jsx`: Top workspace header bar displaying breadcrumbs, page title, search input callback, theme toggle, notification popover, and profile menu preview.
- `Footer.jsx`: Bottom branding footer with copyright notice and anchor links (`#privacy`, `#terms`, `#security`).

## How It Works
`DesignSystemShowcase.jsx` (`/design-system`) imports all four components (`Navbar`, `Sidebar`, `DashboardHeader`, `Footer`) to demonstrate Talentflow's light/dark navigation chrome interactively. `Navbar` and `DashboardHeader` hook into `ThemeContext` via `useTheme()`.

## Important Notes
- The live application portals (`CandidateLayout`, `RecruiterLayout`, and `EmployeeLayout`) render their own portal-specific sidebars, unread message counters, and role-switching dropdowns directly inside `client/src/layouts/` rather than importing `navigation/Sidebar.jsx` or `navigation/DashboardHeader.jsx`.
- `DashboardHeader.jsx` and `Sidebar.jsx` contain sample showcase labels/entries strictly for visual previewing on `/design-system`.
