# layouts

## Purpose
The `layouts` directory houses full-page scaffold wrappers that structure the application viewport for distinct user roles and authentication flows. They assemble sidebars, headers, mobile drawers, and content containers.

## Contents
- `AuthLayout.jsx`: Centered layout shell for authentication screens (`LoginPage`, `RegisterPage`) featuring background gradients and brand typography.
- `CandidateLayout.jsx`: Workspace layout for job seekers with applicant-oriented navigation links, job search shortcuts, and status counters.
- `RecruiterLayout.jsx`: Management workspace layout for recruiters and hiring managers featuring requisition trackers, pipeline selectors, and talent discovery links.
- `EmployeeLayout.jsx`: Collaboration workspace layout for active employees featuring career goals, learning tracks, project workspaces, and team tools.

## How It Works
Layouts utilize React Router's `<Outlet />` component to render nested child route views inside their predefined grid structures. Each layout validates the authenticated user's credentials and permissions. If an unauthorized user attempts to access a layout (e.g. candidate trying to view recruiter layout), the layout redirects them to their authorized home or login.

## Important Notes
- `EmployeeLayout` verifies that the current user has `isEmployee: true` and an active organization association before granting access to employee workspace routes.
- Layouts are responsive and collapse sidebars into mobile drawers on viewports below `1024px`.
