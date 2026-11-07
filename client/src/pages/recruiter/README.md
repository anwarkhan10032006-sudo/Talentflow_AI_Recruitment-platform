# recruiter

## Purpose
The `recruiter` directory contains management interfaces for recruiters, hiring managers, and enterprise talent acquisition teams to post jobs, evaluate candidates, schedule interviews, and manage hiring pipelines.

## Contents
- `RecruiterOverviewPage.jsx`: Executive recruitment dashboard showing open requisitions, candidate pipeline counts, interview schedules, and recent applications.
- `OpenPositionsPage.jsx` & `JobManagementPage.jsx`: Job posting, editing, archiving, and requirement configuration interfaces.
- `CandidatesPage.jsx`: Searchable talent pool of all applicants across open positions with skill tag filtering and quick-action shortcuts.
- `CandidateDetailPage.jsx`: Comprehensive applicant dossier featuring resume preview, AI semantic scoring, recruitment pipeline progression stepper (Steps 1–6), interview notes, formal offer extension, and employee conversion/offboarding controls.
- `InterviewsPage.jsx`: Interview scheduling and management calendar with video conference link support and meeting status toggles.
- `OrganizationPage.jsx`: Company branding profile, office locations, domain configurations, and team member listings.
- `RecruiterSettingsPage.jsx`: Notification preferences, recruitment defaults, and account credentials management.
- `ReportsPage.jsx`: Analytics on time-to-hire, applicant drop-off, source attribution, and pipeline throughput.

## How It Works
Recruiter pages query endpoints via `recruiterService.js`. In `CandidateDetailPage.jsx`, recruiters advance candidates through recruitment stages (`Applied` → `Shortlisted` → `Screening` → `Interview` → `Offer` → `Accepted`). Once an offer is accepted, recruiters can click "Confirm & Activate as Employee" to transition the candidate into an active organization employee, or offboard the employee with a single click.

## Important Notes
- Recruitment stages strictly isolate actions: candidates who are hired cannot be rejected, only offboarded.
- The pipeline stepper displays an emerald badge and checkmark for `Accepted` candidates.
