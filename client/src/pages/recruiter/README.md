# recruiter

## Purpose
The `recruiter` directory provides the 9 management views for the Recruiter Console, enabling job requisition publishing, 7-criteria ATS candidate evaluation, interview scheduling, offer management, employee conversion/offboarding, organization setup, and analytics reporting.

## Contents
- `RecruiterOverviewPage.jsx`: Recruiter KPI summary dashboard (open jobs, applicants, interviews, offers, recent applications, and quick navigation).
- `OpenPositionsPage.jsx`: Requisition management interface to create, edit, filter, pause, close, or reopen jobs.
- `JobManagementPage.jsx`: Single-job workspace displaying requisition details, inline job editing, and scoped applicant pipeline management.
- `CandidatesPage.jsx`: Searchable candidate directory with job/stage filters, ATS score filtering, side-by-side comparison modal, and bulk stage transitions.
- `CandidateDetailPage.jsx`: Comprehensive 5-tab applicant dossier (`Overview & Feedback`, `Timeline History`, `Messages & Chat`, `Interview Round`, `Job Offer`) featuring submitted resume preview/download, 7-criteria ATS breakdown, Gemini/deterministic job-fit analysis, private recruiter notes, Socket.IO messaging, interview scorecards, formal offer extension, rejection with learning resources, candidate-to-employee conversion, and single-click employee offboarding.
- `InterviewsPage.jsx`: Central interview schedule dashboard for booking rounds, reviewing candidate reschedule requests, and submitting interview scorecards.
- `OrganizationPage.jsx`: Organization profile management, employee directory, token invitation creation/revocation, candidate conversion modal, and department/team management.
- `ReportsPage.jsx`: Pipeline funnel metrics, Recharts ATS score distribution bar chart, sourcing channel analytics, top skills summary, requisition performance table, and CSV download (`exportReportsCsv`).
- `RecruiterSettingsPage.jsx`: Personal recruiter profile and photo upload (`recruiterService`), company workspace details, and hiring alert preference toggles.

## How It Works
All views call backend endpoints under `/api/recruiter/*` and `/api/messages/*` via `recruiterService.js`. In `CandidateDetailPage.jsx`, recruiters advance candidates sequentially (`Applied` -> `Shortlisted` -> `Screening` -> `Interview` -> `Offer` -> `Accepted`), extend formal offers, or transition accepted hires into the organization's Employee Portal.

## Important Notes
- When a candidate is an active employee (`roles` includes `'employee'` with `employeeProfile.status === 'Active'` or application status is `'Accepted'`), the "Reject Candidate" action is replaced with **`Offboard`**, which revokes Employee Portal access while keeping candidate history intact.
- In `RecruiterSettingsPage.jsx`, profile and organization forms persist to MongoDB via API calls, whereas notification checkbox toggles currently update client-side state only.
