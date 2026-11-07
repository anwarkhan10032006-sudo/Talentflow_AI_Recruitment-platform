# services

## Purpose
The `services` directory provides the client-side API communication layer. It encapsulates Axios HTTP instances, authorization interceptors, request formatting, and domain-specific endpoint helper functions.

## Contents
- `api.js`: Base Axios instance configured with base URL (`http://localhost:5000/api`), timeout settings, and automatic request interceptors attaching JWT Bearer tokens from `localStorage`.
- `candidateService.js`: API helper methods for candidate job searches, resume uploads, application submissions, and offer acceptance.
- `recruiterService.js`: API helper methods for job CRUD operations, pipeline stage updates, applicant notes, interview scheduling, and employee conversion/offboarding.
- `employeeService.js`: API helper methods for employee goals, skill updates, learning paths, quizzes, team management, project tasks, and file transfers.

## How It Works
Components and pages import methods directly from these service files (e.g. `candidateService.getApplications()` or `recruiterService.updateApplicationStatus()`). The underlying Axios instance in `api.js` automatically injects the `Authorization: Bearer <token>` header on every request. Response errors (such as HTTP 401 Unauthorized) trigger centralized session clearing when appropriate.

## Important Notes
- No components should use `fetch()` or instantiate independent Axios instances directly; all HTTP operations flow through `api.js`.
- File uploads format payloads into `FormData` and pass custom `multipart/form-data` headers.
