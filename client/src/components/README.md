# components

## Purpose
The `components` directory houses Talentflow's route-guard component, reusable design-system UI primitives, and navigation showcase components.

## Contents
- `ProtectedRoute.jsx`: Authentication and role-authorization route guard reading session state from `AuthContext`.
- `ui/`: 13 reusable atomic UI primitives (`Badge`, `Button`, `Card`, `EmptyState`, `FileUpload`, `Input`, `Modal`, `ProgressBar`, `Select`, `StatCard`, `Table`, `Tabs`, `Toast`).
- `navigation/`: Styleguide navigation widgets (`Navbar`, `Sidebar`, `DashboardHeader`, `Footer`) used by `/design-system`.

## How It Works
`ProtectedRoute.jsx` checks `isAuthenticated`, `loading`, and `allowedRoles` against `userRoles`, redirecting unauthenticated users to `/login` or mismatched roles to their active portal index. Presentational components in `ui/` accept props and callbacks to maintain consistent Talentflow visual tokens across pages.

## Important Notes
- Active portal navigation rails, role switchers, and topbars are implemented directly inside `client/src/layouts/` (`CandidateLayout`, `RecruiterLayout`, `EmployeeLayout`), whereas `navigation/` components are rendered by `DesignSystemShowcase.jsx`.
- `Toast.jsx` also exports `ToastProvider` and `useToast()` for application-wide notification banners.
