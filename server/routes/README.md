# routes

## Purpose
The `routes` directory defines the 12 Express routers mounted in `app.js`, binding HTTP routes to controller actions, authentication/role middleware, and Multer file upload handlers.

## Contents
- `authRoutes.js` (`/api/auth`): `/register`, `/login`, `/logout`, `/me`, `PUT /profile`, `PUT`/`POST /switch-role`, `/recruiter-only`, `/employee-only`.
- `jobRoutes.js` (`/api/jobs`): `GET /`, `GET /:id` (with `optionalAuth`), `GET /:id/eligibility` (`protect`).
- `savedJobRoutes.js` (`/api/saved-jobs`): Candidate saved-jobs list, save, and unsave routes.
- `applicationRoutes.js` (`/api/applications`): Submit applications, fetch `/my` & `/:id`, download/preview submitted resumes, withdraw, respond to interviews, and accept/decline/negotiate offers.
- `resumeRoutes.js` (`/api/resumes`): Multer resume upload (`/upload`), `/active`, `/versions`, `/skill-gaps`, `/recommendations`, `/ats-match/:jobId`, download/preview, activate, and delete.
- `candidateOverviewRoutes.js` (`/api/candidate`): Candidate overview, profile CRUD, and Multer profile-photo upload/delete.
- `messageRoutes.js` (`/api/messages`): `/unread-count`, `/application/:applicationId` GET/POST, `/read/:applicationId`, `/document-submit/:messageId`.
- `recruiterRoutes.js` (`/api/recruiter`): Guarded by `protect` + `requireRecruiter`; overview, profile & photo upload, candidates directory, detail dossiers, pipeline transitions, compare, bulk stage, notes, resume streaming, rejection resources/reject, job CRUD/status, interviews/reschedule/feedback, offers, employee conversion/offboarding, reports & CSV export, and organization/invitations/teams.
- `employeeOverviewRoutes.js` (`/api/employee/overview`): Guarded by `protect` + `requireEmployee`; `GET /`.
- `employeeDevelopmentRoutes.js` (`/api/employee/development`): Guarded by `protect` + `requireEmployee`; goals, personal projects, skill matrix, history, and `/ai-assistant`.
- `employeeLearningRoutes.js` (`/api/employee/learning`): Guarded by `protect` + `requireEmployee`; curated resources, progress tracking, quiz assessments, and `/ai-tutor`.
- `employeeWorkspaceRoutes.js` (`/api/employee/workspace`): Guarded by `protect` + `requireEmployee`; teams, colleagues, invitations, leadership transfer, projects, tasks, reviews, comments, team chat, Multer workspace file `/upload` & `/files/:fileName`, and project `/ai-assistant`.

## How It Works
`server/app.js` mounts all 12 routers under `/api/*` alongside `/api/health` and falls through unmatched paths to a centralized JSON `404` handler.

## Important Notes
- Route ordering in `resumeRoutes.js` places `/active`, `/versions`, `/skill-gaps`, `/recommendations`, and `/ats-match/:jobId` before `/:id` to prevent Express parameter collisions.
- `recruiterRoutes.js` and `employee*Routes.js` apply router-level `protect` and `requireRecruiter` / `requireEmployee` middleware to all child routes.
