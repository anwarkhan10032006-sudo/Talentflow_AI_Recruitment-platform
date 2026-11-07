# models

## Purpose
The `models` directory defines the Mongoose data schemas and relationships that structure Talentflow's data persistence in MongoDB.

## Contents
- `User.js`: Base account schema storing authentication credentials (bcrypt hashed), primary role, candidate profile, and employee subdocument (org link, designation, status).
- `Organization.js`: Company entity schema (name, industry, size, locations, recruiters, employees).
- `Job.js`: Job requisition schema (title, description, skills, experience, compensation, status).
- `Application.js`: Candidate job application schema tracking pipeline stages (`Applied`, `Shortlisted`, `Screening`, `Interview`, `Offer`, `Accepted`, `Declined`, `Offboarded`), stage history, feedback, notes, and extended offers.
- `Resume.js`: Parsed candidate resume details (raw text, structured skills, experience, education, AI classifications).
- `SavedJob.js`: Bookmarked job links saved by candidates.
- `Interview.js`: Scheduled interview rounds with candidate, interviewer, date/time, and meeting links.
- `Message.js`: Direct messages exchanged between recruiters and candidates.
- `Notification.js`: In-app alerts and status change notifications.
- `DevelopmentGoal.js`: Personal goals, milestones, and progress metrics for employees.
- `PersonalProject.js`: Self-directed development projects for individual employees.
- `LearningProgress.js`: Employee learning tracks, completed modules, quiz scores, and assignments.
- `Team.js`: Organization teams with members, roles, and ownership.
- `TeamInvitation.js`: Pending and accepted invitations to join organization teams.
- `TeamProject.js`: Collaborative team projects with milestones and repository links.
- `ProjectTask.js`: Tasks within team projects with assignment, status, comments, and submission attachments.
- `TeamMessage.js`: Real-time chat messages within team channels.
- `EmployeeInvitation.js`: Invitations extended by recruiters to candidates/employees.

## How It Works
Models define data validation, default values, and references (`ref: 'User'`, `ref: 'Job'`, etc.). Methods like `userSchema.methods.matchPassword` assist authentication logic, and pre-save hooks handle automatic password hashing.

## Important Notes
- Candidate-to-employee conversion NEVER creates duplicate `User` records; it activates the `isEmployee` flag and `employeeProfile` on the existing `User`.
- Indexes are applied on high-query fields like `email`, `organizationId`, and `jobId`.
