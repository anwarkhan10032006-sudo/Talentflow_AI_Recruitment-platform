# layouts

## Purpose
Portal-specific layout shells that wrap page content with the appropriate navigation chrome (sidebar, header, footer). Each layout is used as the parent route element for its portal in `App.jsx`.

## Contents

### `AuthLayout.jsx`
Minimal wrapper for public authentication pages (`/login`, `/register`). Provides a centred card container without any navigation chrome.

### `CandidateLayout.jsx`
Layout for the Candidate Portal (`/candidate/*`).
- Renders the sidebar (navigation links: Overview, Find Jobs, Applications, Saved Jobs, Resume & Job Fit, Profile) and the `DashboardHeader`.
- Displays an `<Outlet />` for the active candidate page.
- Provides a role-switch shortcut in the sidebar if the user also holds the `employee` role.

### `RecruiterLayout.jsx`
Layout for the Recruiter Console (`/recruiter/*`).
- Renders the recruiter sidebar (Overview, Candidates, Open Positions, Interviews, Reports, Organization, Settings) and `DashboardHeader`.
- Displays an `<Outlet />` for the active recruiter page.

### `EmployeeLayout.jsx`
Layout for the Employee Hub (`/employee/*`).
- Renders the employee sidebar (My Overview, My Development, Learning Hub, My Workspace, Profile, Resume) and `DashboardHeader`.
- Displays an `<Outlet />` for the active employee page.
- Provides a role-switch shortcut in the sidebar if the user also holds the `candidate` role.

## How It Works

In `App.jsx`, each portal route is declared as:
```jsx
<Route path="/candidate" element={
  <ProtectedRoute allowedRoles={['candidate']}>
    <CandidateLayout />
  </ProtectedRoute>
}>
  <Route index element={<CandidateOverviewPage />} />
  <Route path="jobs" element={<FindJobsPage />} />
  ...
</Route>
```

React Router's `<Outlet />` inside the layout renders the matched child route.

## Important Notes

- Layouts do not perform data fetching — they are pure structural components.
- The `Sidebar` component (`components/navigation/Sidebar.jsx`) renders different navigation links depending on the current portal context.
- Layouts should not be rendered outside their `ProtectedRoute` wrapper.
