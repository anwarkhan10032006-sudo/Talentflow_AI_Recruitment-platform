# pages

## Purpose
The `pages` directory contains top-level routed page views grouped into domain-specific subdirectories according to the user lifecycle: authentication, job candidates, enterprise recruiters, and onboarded employees.

## Contents
- `auth/`: Login and registration pages for unified multi-role authentication.
- `candidate/`: Job search, resume management, application tracking, and profile pages for job seekers.
- `recruiter/`: Job posting, pipeline management, applicant evaluation, interview scheduling, and hiring reports for recruiters.
- `employee/`: Career goals, skill radar, AI learning paths, team collaboration, and task workspaces for active employees.

## How It Works
Each subfolder corresponds to a defined functional domain. Pages load data on mount through typed service files in `client/src/services/` and render user interface widgets from `client/src/components/`. Routing rules in `client/src/App.jsx` bind URLs directly to these page components.

## Important Notes
- Legacy dashboard placeholders (`CandidateDashboard.jsx`, `RecruiterDashboard.jsx`, `EmployeeDashboard.jsx`) have been purged in favor of the active Overview page implementations.
- All pages handle loading, error, and empty states cleanly without hardcoded mock data.
