# services

## Purpose
The `services` directory provides the client-side HTTP communication layer, centralizing Axios configuration, dynamic environment URL resolution, JWT Bearer token injection, 401 session handling, and domain-grouped API calls.

## Contents
- `api.js`: Shared Axios instance configured with `baseURL: import.meta.env.VITE_API_URL || '/api'`, request JWT Bearer interceptor, global 401 session expiration redirect, and core `authService`.
- `candidateService.js`: API wrapper for Candidate Overview, Profile & Photo, Job Search & Eligibility, Applications, Interview/Offer responses, Messaging, Saved Jobs, Resume Upload/Preview/Download/Versions, ATS Matching, and Skill Gaps.
- `recruiterService.js`: API wrapper for Recruiter Overview & Profile, Candidate Directory, Pipeline Stage Transitions, Bulk Stage/Compare, Rejection Resources, Resume Streaming, Job Requisitions CRUD, Interview Scheduling & Scorecards, Offer Extension, Employee Conversion/Offboarding, Analytics/CSV Export, and Organization Management.
- `employeeService.js`: API wrapper for Employee Overview, Development Goals & Personal Projects CRUD, Skill Matrix, AI Career Assistant, Learning Resources, Progress & Assessments, AI Learning Tutor, Teams, Colleagues, Invitations, Team Projects, Tasks/Reviews/Files, Team Chat, and AI Project Architect.

## How It Works
Pages and contexts invoke service helpers (such as `candidateService.getMyApplications()` or `recruiterService.updateApplicationStage()`). In development, Vite reverse-proxies `/api`, `/uploads`, and `/socket.io` requests to `http://localhost:5000`. In production, `VITE_API_URL` allows pointing to external backend APIs.

## Important Notes
- All endpoints use the central Axios instance in `api.js`, which guarantees that the active JWT token is passed on every authenticated request.
- Binary downloads and previews (`downloadResume`, `previewCandidateResume`, `exportReportsCsv`) request `{ responseType: 'blob' }`.
- Legacy dead-code helpers (`jobsService`, `applicationsService`) previously in `api.js` have been cleanly eliminated.
