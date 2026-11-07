# candidate

## Purpose
The `candidate` directory contains all views dedicated to the Candidate experience, including job discovery, application status tracking, AI resume scoring, and personal profile management.

## Contents
- `CandidateOverviewPage.jsx`: Candidate home dashboard displaying active application pipelines, saved jobs, upcoming interview schedules, and recent notifications.
- `FindJobsPage.jsx`: Searchable job board with filters for job type, location, experience level, salary range, and remote flexibility.
- `ApplicationsPage.jsx`: Stage-by-stage application tracker showing status progressions, formal offer negotiations, and interview details.
- `ResumeJobFitPage.jsx`: AI-assisted resume parser and job-fit analysis tool providing skill gap recommendations and ATS match scores.
- `SavedJobsPage.jsx`: Bookmarked job listings for easy application review.
- `CandidateProfilePage.jsx`: Personal information, experience history, education, skills, and resume upload management.

## How It Works
Candidate pages communicate with the backend via `candidateService.js` and `api.js`. When candidates accept a formal offer in `ApplicationsPage.jsx`, their status updates to `Accepted`, enabling downstream conversion to Employee status while keeping their candidate history intact.

## Important Notes
- Candidates with an accepted offer and active employment have the option to switch to the Employee Portal directly from their navigation sidebar.
- Resume uploads trigger background text parsing and skill extraction via the server's AI document pipeline.
