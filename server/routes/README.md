# routes

## Purpose
The `routes` directory maps incoming REST API endpoints to their corresponding controllers and security middlewares, defining the public and private HTTP contract for Talentflow.

## Contents
- `authRoutes.js`: `/api/auth` (login, register, `/me`, update-profile, switch-role).
- `jobRoutes.js`: `/api/jobs` (public job listings and candidate job queries).
- `savedJobRoutes.js`: `/api/saved-jobs` (candidate bookmarks).
- `applicationRoutes.js`: `/api/applications` (candidate application lifecycle and offer actions).
- `resumeRoutes.js`: `/api/resumes` (resume upload, parsing, and semantic extraction).
- `candidateOverviewRoutes.js`: `/api/candidate/overview` (candidate home dashboard data).
- `recruiterRoutes.js`: `/api/recruiter/*` (recruiter dashboard, candidate dossier, pipeline updates, offer extensions, employee conversion, offboarding).
- `employeeOverviewRoutes.js`: `/api/employee/overview` (employee dashboard overview).
- `employeeDevelopmentRoutes.js`: `/api/employee/development` (goals, milestones, skills radar, personal projects).
- `employeeLearningRoutes.js`: `/api/employee/learning` (learning tracks, quizzes, assignments, AI learning tutor).
- `employeeWorkspaceRoutes.js`: `/api/employee/workspace` (teams, team invitations, team projects, tasks, comments, file uploads).
- `messageRoutes.js`: `/api/messages` (direct messaging and conversation histories).

## How It Works
`app.js` mounts each router onto a specific prefix (e.g. `app.use('/api/recruiter', recruiterRoutes)`). Each route file declares HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), applies `protect` and `authorize` guards where appropriate, and binds to controller action handlers.

## Important Notes
- All routes return standardized JSON responses.
- Unhandled routes fall through to a centralized 404 handler in `app.js`.
