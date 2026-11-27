# controllers

## Purpose
The `controllers` directory implements Talentflow's REST API request handling, validation, database persistence, AI service orchestration, and Socket.IO event dispatching across all 17 controller modules.

## Contents
- `authController.js`: Multi-role user registration, login, `POST /api/auth/logout`, session profile lookup (`/me`), profile updates (including sync across `candidateProfile`/`employeeProfile`), and role switching (`/switch-role`).
- `candidateOverviewController.js`: Candidate Overview dashboard aggregation (`getCandidateOverview`), Candidate Profile CRUD (`getCandidateProfile`, `updateCandidateProfile`), and photo upload/deletion.
- `jobController.js` & `savedJobController.js`: Job search/filtering with optional match enrichment, single-job lookup, eligibility evaluation, and saved-job bookmark management (`all`, `eligible`, `high_match`, `closing_soon`, `applied`, `closed`).
- `applicationController.js`: Candidate job application creation with frozen `resumeSubmitted` snapshots, pipeline retrieval, submitted resume preview/download, withdrawal, interview confirmation/rescheduling, and exclusive offer acceptance/decline/negotiation.
- `resumeController.js`: Resume PDF/DOCX/TXT upload processing via `resumeExtractor` + `geminiResumeService` (with heuristic fallback), active/version queries, preview/download streaming, activation, safe deletion, 7-criteria ATS match, recommendations, and skill-gap roadmaps.
- `messageController.js`: Application-scoped real-time messaging (`Socket.IO`), unread counts, read markers, and document submission requests.
- `recruiterController.js`, `recruiterJobController.js`, `recruiterCandidateController.js`, `recruiterInterviewController.js`, `recruiterReportController.js`: Recruiter dashboard KPIs and profile/photo management, job requisition CRUD/status transitions, candidate directory/comparison/bulk stage updates/notes/resume streaming/rejection resources/offer extension/employee conversion & offboarding, multi-round interviews/reschedule review/scorecards, and pipeline analytics + CSV exports.
- `organizationController.js`: Organization profile CRUD, verified employee directory, token-based employee invitations & revocation, candidate-to-employee conversion, and team management.
- `employeeOverviewController.js`: Employee profile metadata, 10-point skill radar across 4 evidence tiers, milestones, deliverables, and activity stream.
- `employeeDevelopmentController.js`: Development goals CRUD, personal projects CRUD, dynamic skill gap matrix, development history, and AI Career Assistant (`gemini-2.5-flash` with deterministic markdown fallback).
- `employeeLearningController.js`: Curated 7-resource learning catalog (`CURATED_RESOURCES`), enrollment, progress logging, fixed 3-question skill assessment scoring, and AI Learning Tutor.
- `employeeWorkspaceController.js`: Intra-organization teams, member invitations, team projects, Kanban tasks (status transitions, work submissions, reviews, comments), attachment uploads/downloads, team chat, and AI Project Architect.

## How It Works
Express routes forward authenticated and role-authorized requests to controller handlers, which operate directly on Mongoose models and domain services (`geminiResumeService`, `matchingEngine`, `resumeExtractor`, `urlValidator`) and emit real-time Socket.IO events via `req.app.get('io')`.

## Important Notes
- Controllers enforce ownership and tenant isolation on applications, resumes, recruiter requisitions, and organization workspaces.
- Submitted resumes stored in `Application.resumeSubmitted` are preserved independently of later resume version changes or deletions.
