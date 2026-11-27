# models

## Purpose
The `models` directory defines all 18 Mongoose schemas governing persistence, validation rules, indexes, and relationships across MongoDB collections.

## Contents
- `User.js`: Multi-role identity storing `roles` (`['candidate', 'recruiter', 'employee', 'admin']`), `activeRole`, bcrypt-hashed `password` (12 salt rounds), `avatar`, nested `candidateProfile`, `recruiterProfile`, and `employeeProfile` (with `status`: `'Active' | 'Onboarding' | 'Inactive'`), plus `comparePassword()`, `toPublicJSON()`, and `calculateProfileCompletion()`.
- `Organization.js`: Employer company entity (`owner`, `members`, `industry`, `size`, `location`, `website`, `description`).
- `Job.js`: Job requisitions (`requiredSkills`, `preferredSkills`, `eligibleBranches`, `minCGPA`, `cgpaScale`, `salary`, `workMode`, `jobType`, `status`, `closingDate`).
- `Application.js`: Applications tracking `status` across `'Applied'`, `'Shortlisted'`, `'Screening'`, `'Interview'`, `'Offer'`, `'Accepted'`, `'Declined'`, `'Rejected'`, `'Withdrawn'`, `'Offboarded'`, `stageHistory`, `resumeSubmitted` immutable snapshot, `criteriaScores`, `recruiterAiFit`, `recruiterNotes`, `interview`, and `offer` (including negotiation counter-terms).
- `Resume.js`: Resume metadata, binary path (`fileUrl`), version flags (`version`, `isActiveVersion`, `isDeleted`), `extractedData`, `aiAnalysis`, `analysisSource` (`'gemini' | 'fallback' | 'cached'`), and cached `skillGapAnalysis`.
- `SavedJob.js`: Candidate job bookmarks linked by `user` + `job`.
- `Interview.js`: Multi-round interview records with round type, schedule details, candidate `rescheduleRequest`, interviewer `feedback` scorecard, and status.
- `Message.js`: Candidate-recruiter conversation messages (`'text'`, `'document_request'`, `'system'`).
- `Notification.js`: User notifications for application, interview, offer, AI, and system updates.
- `DevelopmentGoal.js`: Employee goals with milestones, category, priority, target date, and progress percentage.
- `PersonalProject.js`: Self-directed employee projects with tech stack, tasks, priority, and repository link.
- `LearningProgress.js`: Employee course enrollments, completion percentages, logged hours, and `assessmentScore` / `assessmentPassed`.
- `Team.js`: Organization teams with `leader`, `members`, `department`, `focusArea`, and `organization`.
- `TeamInvitation.js`: Team membership invitations (`Pending`, `Accepted`, `Declined`, `Cancelled`).
- `TeamProject.js`: Collaborative team projects linking `team`, `lead`, and `organization`.
- `ProjectTask.js`: Kanban project tasks (`To Do`, `In Progress`, `Under Review`, `Completed`, `Blocked`), comments, attachments, `submission`, and `review`.
- `TeamMessage.js`: Real-time chat messages persisted inside team channels.
- `EmployeeInvitation.js`: Tokenized recruiter-issued invitations to join an `Organization` (`Pending`, `Accepted`, `Expired`, `Revoked`).

## How It Works
Models enforce schema enums, field defaults, compound indexes, and entity references (`ref: 'User'`, `ref: 'Organization'`, etc.). `User.js` provides a pre-save bcrypt hashing hook so plain-text passwords are never stored.

## Important Notes
- Candidate-to-employee transition updates `'employee'` into `User.roles` and sets `employeeProfile` on the **existing** `User` document—never duplicating user accounts.
- `Application.js` and `Resume.js` keep submitted application snapshots independent from live profile edits or resume deletion.
