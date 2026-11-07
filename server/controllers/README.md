# controllers

## Purpose
The `controllers` directory encapsulates backend business logic, request validation, database CRUD interactions, and API response formatting across all Talentflow workflows.

## Contents
- `authController.js`: Registration, login, session validation (`/me`), password hashing, and role switching.
- `jobController.js` & `savedJobController.js`: Candidate job search, filter queries, and job bookmarking.
- `applicationController.js`: Candidate application submission, interview tracking, and offer acceptance/negotiation.
- `resumeController.js`: Resume uploads, document parsing, AI skill extraction, and ATS scoring.
- `candidateOverviewController.js`: Aggregated candidate dashboard statistics and timeline updates.
- `recruiterController.js`, `recruiterJobController.js`, `recruiterCandidateController.js`, `recruiterInterviewController.js`, `recruiterReportController.js`: Recruiter operations including pipeline transitions, applicant notes, interview rounds, offer creation, employee conversion, offboarding, and analytics.
- `organizationController.js`: Company registration, profile updates, and colleague listings.
- `employeeOverviewController.js`: Employee portal statistics, goal summaries, and organization affiliations.
- `employeeDevelopmentController.js`: Personal goals, milestones, skill radar evaluation, and personal projects.
- `employeeLearningController.js`: Curated learning tracks, interactive quizzes, assignments, and AI tutor assistance.
- `employeeWorkspaceController.js`: Team creation, colleague invitations, team projects, task boards, comments, and file attachments.
- `messageController.js`: Direct messaging and interview communication.

## How It Works
Route definitions forward incoming HTTP requests to controller functions. Controllers extract validated inputs from `req.body`, `req.params`, and `req.user` (injected by authentication middleware). Controllers interact with Mongoose models and specialized services, returning standard JSON payloads (`{ success: true, data: ... }`).

## Important Notes
- Controllers enforce strict multi-tenant authorization (e.g. employees cannot access teams from external organizations; recruiters cannot access another company's candidates).
- Controllers return clean HTTP status codes (200 OK, 201 Created, 400 Bad Request, 403 Forbidden, 404 Not Found, 500 Server Error).
