# employee

## Purpose
The `employee` directory contains the 6 views of the Employee Portal, covering personal KPI overviews, career skill development, learning tracks, intra-organization team collaboration, profile editing, and resume synchronization.

## Contents
- `MyOverviewPage.jsx`: Displays active organization/designation metadata, 10-point skill radar counts by verification tier (`Demonstrated`, `Applied`, `Learning`, `Target`), career milestones, upcoming deliverables, and activity items.
- `MyDevelopmentPage.jsx`: Interactive goal CRUD with milestone progress, personal projects CRUD, dynamic skill gap matrix, development history, and Gemini AI Career Assistant drawer.
- `LearningHubPage.jsx`: Curated resource catalog filtering, course enrollment, progress logging, 3-question skill quiz assessments, and Gemini AI Learning Tutor drawer.
- `MyWorkspacePage.jsx`: Intra-organization team creation, colleague search/invitations, project CRUD, Kanban task workflow (create, transition status, submit work URL, approve/request revisions, comments, file attachments), Socket.IO team chat (`team_<id>`), and Gemini AI Project Architect drawer.
- `EmployeeProfilePage.jsx`: Manages `employeeProfile` designation, department, experience years, competency/target levels, bio, skills inventory, and links via `authService.updateProfile`.
- `EmployeeResumePage.jsx`: Manages resume uploads (PDF/DOC/DOCX), Gemini extraction summaries, modal preview, downloads, and version deletion.

## How It Works
Employee pages fetch data from `/api/employee/*` via `employeeService.js` (and `candidateService` / `authService` for resume and profile operations). Backend endpoints enforce `protect` + `requireEmployee`, scoping Workspace collaboration by organization when present.

## Important Notes
- Access requires `'employee'` in `user.roles` and `employeeProfile.status !== 'Inactive'`; both converted candidates and directly registered employees (even without an organization) can access Employee Overview, Development, Learning, Profile, and Resume.
- `candidateService.js` supports both `setActiveResume(id)` and `activateResumeVersion(id)` for full compatibility across candidate and employee resume management views.
