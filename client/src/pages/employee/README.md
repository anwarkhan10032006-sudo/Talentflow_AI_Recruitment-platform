# employee

## Purpose
The `employee` directory contains the Employee Portal views, focusing on personal career development, continuous learning, and team collaboration for active employees within an organization.

## Contents
- `MyOverviewPage.jsx`: Employee dashboard displaying current organization credentials, active team memberships, goal progress metrics, and upcoming tasks.
- `MyDevelopmentPage.jsx`: Personal career development workspace featuring interactive skill radar charts, evidence classification, and milestone-driven career goals.
- `LearningHubPage.jsx`: Curated learning tracks, interactive quizzes, assignments, and integrated AI Learning Assistant for skill acquisition.
- `MyWorkspacePage.jsx`: Collaborative team workspace for creating teams, inviting organization colleagues, managing team projects, assigning tasks, sharing files, and real-time team chat.
- `EmployeeProfilePage.jsx`: Professional profile management with designation, department, skills, and bio.
- `EmployeeResumePage.jsx`: Resume view and upload interface allowing employees to refresh their CV and trigger skill profile updates.

## How It Works
Employee pages interact with backend endpoints defined under `/api/employee/*` via `employeeService.js`. Access is strictly restricted to authenticated users whose `isEmployee` flag is `true` and who have an active `organizationId`. Socket.IO real-time channels allow immediate task updates and instant team messaging.

## Important Notes
- Directly registered employees and converted candidates both receive complete access to profile and resume upload interfaces.
- Offboarded employees are automatically restricted from accessing employee routes and teams.
