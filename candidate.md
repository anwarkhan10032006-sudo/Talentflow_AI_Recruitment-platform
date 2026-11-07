# TALENTFLOW — CANDIDATE PLATFORM SPECIFICATION & ARCHITECTURE REFERENCE

> **Purpose:** Comprehensive architectural, functional, and technical reference of the entire TALENTFLOW Candidate Platform. This document serves as the single source of truth for engineering the upcoming **Recruiter Platform (Part 6)**, detailing all data contracts, state lifecycles, shared models, API endpoints, ATS algorithms, and candidate-recruiter interaction points.

---

## 1. Executive Summary & Ecosystem Role

TALENTFLOW connects three stakeholder portals: **Candidate Portal**, **Recruiter Console**, and **Employee Hub**. 

The **Candidate Platform** is the job-seeker facing side of the ecosystem. It provides:
1. **Dynamic Dashboard & Overview:** Real-time funnel metrics, application statuses, upcoming interviews, and high-match recommended jobs.
2. **Multi-Faceted Job Search & Eligibility Engine:** Search across roles, locations, work modes, and compensation with automated pre-application eligibility checks and 7-criteria weighted ATS Fit Scores.
3. **Application Lifecycle Management:** Full progression across 8 stages (Applied → Shortlisted → Screening → Interview → Offer → Accepted / Declined, plus Rejected & Withdrawn), with interview confirmations/rescheduling and formal offer review.
4. **Real-Time Recruiter Collaboration:** Socket.IO bidirectional chat, unread tracking, and inline document request fulfillment.
5. **Shortlist & Saved Jobs:** Bookmarking with live deadline tracking and closing-soon alerts.
6. **Gemini AI Resume Intelligence & Multi-Version Hub:** Document extraction (PDF/DOCX), semantic skill categorization, 7-criteria weighted ATS evaluation, dynamic career gap analysis with official documentation resources, and multi-version resume management with application snapshot preservation.
7. **Candidate Profile & Portfolio:** Lossless high-definition circular profile photography, 16-input dynamic completion meter, categorized technical skills, academic credentials, and validated professional links (LinkedIn, GitHub, LeetCode, Portfolio).

---

## 2. Shared Data Models & Database Schemas

The Candidate Platform interacts directly with the shared MongoDB Mongoose schemas that the **Recruiter Console** will also read and write.

### 2.1. `User` Schema (`server/models/User.js`)
Multi-role account model supporting `candidate`, `recruiter`, and `employee` roles simultaneously:
```javascript
{
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  roles: [{ type: String, enum: ['candidate', 'recruiter', 'employee'], default: ['candidate'] }],
  activeRole: { type: String, enum: ['candidate', 'recruiter', 'employee'], default: 'candidate' },
  avatar: { type: String, default: '' },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },

  // Candidate-specific Profile Data
  candidateProfile: {
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    profilePhoto: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    preferredWorkMode: { type: String, enum: ['Remote', 'Hybrid', 'Onsite', 'Any'], default: 'Any' },
    openToWork: { type: Boolean, default: true },
    experienceYears: { type: Number, default: 0 },

    // Academic Education Baseline
    education: {
      institution: { type: String, default: '' },
      degree: { type: String, default: '' },
      branch: { type: String, default: '' },
      cgpa: { type: Number, default: 0 },
      backlogs: { type: Number, default: 0 },
      passoutYear: { type: Number, default: null }
    },

    // Categorized Technical Skills
    skillsCategorized: [
      {
        name: { type: String, required: true },
        category: {
          type: String,
          enum: [
            'Programming Languages',
            'Frontend Development',
            'Backend Development',
            'Databases',
            'Cloud & DevOps',
            'Tools & Technologies',
            'Other Skills'
          ],
          default: 'Other Skills'
        },
        proficiency: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
        source: { type: String, enum: ['Resume', 'Declared'], default: 'Declared' }
      }
    ],

    // Flat array maintained for backward compatibility with ATS Matcher
    skills: [{ type: String }],

    // Target Career Interests
    careerInterests: {
      preferredRoles: [{ type: String }],
      preferredLocations: [{ type: String }],
      expectedSalaryMin: { type: Number, default: 0 },
      expectedSalaryMax: { type: Number, default: 0 }
    },

    // Sanitized Professional Links
    socialLinks: {
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      leetcode: { type: String, default: '' },
      portfolio: { type: String, default: '' },
      additional: [
        {
          label: { type: String, required: true },
          url: { type: String, required: true }
        }
      ]
    }
  }
}
```

---

### 2.2. `Job` Schema (`server/models/Job.js`)
Published job requisitions created by recruiters, searched and applied to by candidates:
```javascript
{
  title: { type: String, required: true, trim: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  department: { type: String, required: true },
  description: { type: String, required: true },
  responsibilities: [{ type: String }],

  // ATS Matching & Filtering Criteria
  requiredSkills: [{ type: String, required: true }],
  preferredSkills: [{ type: String }],
  minExperience: { type: Number, default: 0 },

  // Strict Eligibility Baseline
  eligibleBranches: [{ type: String }], // e.g. ['Computer Science', 'Information Technology']
  minCGPA: { type: Number, default: 0 },
  maxBacklogs: { type: Number, default: 0 },

  // Logistics & Metadata
  location: {
    city: { type: String, required: true },
    country: { type: String, default: 'India' }
  },
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'Onsite'], default: 'Onsite' },
  jobType: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'], default: 'Full-time' },
  salary: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    period: { type: String, default: 'LPA' }
  },
  openingDate: { type: Date, default: Date.now },
  closingDate: { type: Date, required: true },
  expectedJoiningDate: { type: Date },
  status: { type: String, enum: ['Active', 'Paused', 'Closed', 'Draft'], default: 'Active' },
  applicantsCount: { type: Number, default: 0 }
}
```

---

### 2.3. `Application` Schema (`server/models/Application.js`)
The core handshake record between candidate and recruiter:
```javascript
{
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // 8 Pipeline Stages
  status: {
    type: String,
    enum: [
      'Applied',
      'Shortlisted',
      'Screening',
      'Interview',
      'Offer',
      'Accepted',
      'Declined',
      'Rejected',
      'Withdrawn'
    ],
    default: 'Applied'
  },

  // Audit trail of stage changes with timestamps and recruiter/system notes
  stageHistory: [
    {
      stage: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
      note: { type: String, default: '' },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }
  ],

  // ATS Score Snapshot at time of application
  matchScore: { type: Number, default: 0 },
  criteriaScores: {
    technicalSkills: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    eligibility: { type: Number, default: 0 },
    certifications: { type: Number, default: 0 },
    additionalSkills: { type: Number, default: 0 }
  },
  eligibility: {
    status: { type: String, enum: ['Eligible', 'Not Eligible', 'Information Missing'] },
    details: [{ type: String }],
    missingCriteria: [{ type: String }]
  },

  // Immutable Submitted Resume Snapshot
  resumeSubmitted: {
    url: { type: String, required: true },
    fileName: { type: String, required: true },
    version: { type: Number, default: 1 },
    extractedSkills: [{ type: String }]
  },

  candidateNote: { type: String, default: '' },
  appliedDate: { type: Date, default: Date.now },

  // Recruiter Screening Details
  screening: {
    passed: { type: Boolean },
    score: { type: Number },
    notes: { type: String },
    completedAt: { type: Date }
  },

  // Recruiter Interview Coordination
  interview: {
    round: { type: String }, // e.g. 'Technical Round 1', 'System Design'
    date: { type: Date },
    time: { type: String },
    type: { type: String, enum: ['Technical', 'HR', 'Managerial', 'Behavioral'] },
    interviewer: { type: String },
    videoLink: { type: String },
    confirmationStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Reschedule Requested'],
      default: 'Pending'
    },
    rescheduleReason: { type: String, default: '' }
  },

  // Formal Offer Details
  offer: {
    position: { type: String },
    salary: { type: String },
    details: { type: String },
    extendedAt: { type: Date },
    expiresAt: { type: Date },
    responseStatus: {
      type: String,
      enum: ['Pending', 'Accepted', 'Declined'],
      default: 'Pending'
    },
    declineReason: { type: String, default: '' }
  }
}
```

---

### 2.4. `Resume` Schema (`server/models/Resume.js`)
Multi-version resume profile storage:
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  version: { type: Number, required: true },
  fileUrl: { type: String, required: true },
  originalFileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  fileType: { type: String, required: true },
  rawText: { type: String, default: '' },
  ocrApplied: { type: Boolean, default: false },
  readinessScore: { type: Number, default: 70 },
  isActiveVersion: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },

  // AI-Extracted Profile Data
  extractedData: {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    location: { type: String },
    headline: { type: String },
    summary: { type: String },
    skills: [{ type: String }],
    education: [
      {
        institution: { type: String },
        degree: { type: String },
        branch: { type: String },
        cgpa: { type: Number },
        year: { type: String },
        honors: { type: String }
      }
    ],
    experience: [
      {
        company: { type: String },
        role: { type: String },
        duration: { type: String },
        description: { type: String }
      }
    ],
    projects: [
      {
        title: { type: String },
        techStack: [{ type: String }],
        description: { type: String },
        liveUrl: { type: String },
        githubUrl: { type: String }
      }
    ],
    certifications: [
      {
        name: { type: String },
        issuer: { type: String },
        year: { type: String },
        licenseNumber: { type: String }
      }
    ]
  },

  // Gemini AI Analysis
  analysis: {
    summary: { type: String },
    strengths: [{ type: String }],
    improvementSuggestions: [{ type: String }],
    technicalSkills: [{ type: String }],
    careerReadinessScore: { type: Number }
  },

  // Role-Specific Skill Gap Analysis
  skillGapAnalysis: {
    targetJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    targetJobTitle: { type: String },
    generatedAt: { type: Date },
    analysisSource: { type: String },
    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    recommendedLearningTopics: [
      {
        skill: { type: String },
        category: { type: String },
        priorityBadge: { type: String },
        shortExplanation: { type: String },
        targetJobRoles: [{ type: String }]
      }
    ],
    suggestedProjects: [
      {
        title: { type: String },
        difficultyBadge: { type: String },
        techStack: [{ type: String }],
        shortGoal: { type: String },
        architectureSummary: { type: String }
      }
    ],
    learningResources: [
      {
        skill: { type: String },
        title: { type: String },
        provider: { type: String },
        url: { type: String },
        shortOutcome: { type: String }
      }
    ]
  }
}
```

---

### 2.5. `Message` Schema (`server/models/Message.js`)
Bidirectional chat between candidate and recruiter:
```javascript
{
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ['text', 'document_request', 'document_submission', 'interview_notice', 'offer_notice', 'system'],
    default: 'text'
  },
  documentRequest: {
    documentName: { type: String },
    description: { type: String },
    status: { type: String, enum: ['Pending', 'Submitted', 'Approved', 'Rejected'], default: 'Pending' },
    fileUrl: { type: String }
  },
  read: { type: Boolean, default: false },
  readAt: { type: Date }
}
```

---

### 2.6. `SavedJob` Schema (`server/models/SavedJob.js`)
Candidate bookmarked positions:
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  savedAt: { type: Date, default: Date.now }
}
```

---

## 3. Frontend Architecture & Page Workflows

All candidate pages are housed in `client/src/pages/candidate/` under `CandidateLayout.jsx` with a fixed 6-item sidebar:

| Page Component | Route Path | Core Capabilities & Functionality |
|---|---|---|
| **`CandidateOverviewPage.jsx`** | `/candidate/overview` | Dynamic Profile Completion (16 inputs), Application Funnel Counters (`total`, `shortlisted`, `screening`, `interview`, `offers`), Recommended Jobs with synchronized `Fit Score`, Career Progress summary, and Upcoming Activities timeline. |
| **`FindJobsPage.jsx`** | `/candidate/jobs` | Multi-filter search (Role, Company, Location, Work Mode, Dept, Job Type, Salary, Skills), Dedicated Job Details Modal, live **`Fit Score`** badge, pre-application **Eligibility Checker**, and Duplicate-guarded Direct Apply. |
| **`ApplicationsPage.jsx`** | `/candidate/applications` | Directory of submitted applications with filter tabs (All, Active, Interview, Offer, Archived). Dedicated multi-tab Modal: **Stage Timeline & Audit History**, **Real-Time Recruiter Chat & Document Submissions**, **Interview Confirmation / Rescheduling**, and **Offer Accept / Decline**. |
| **`SavedJobsPage.jsx`** | `/candidate/saved-jobs` | Personal shortlist with live **`Fit Score`** badges, days-to-deadline calculations, and interactive filters (All, Eligible, High Match 75%+, Closing Soon ≤5 days, Already Applied). |
| **`ResumeJobFitPage.jsx`** | `/candidate/resume` | Gemini AI Resume Intelligence with 6 sub-tabs: **AI Resume Analysis**, **Extracted Profile Data**, **Weighted ATS Matcher**, **Skill Gap & Learning Topics**, **Job Matches**, and **Resume Version History**. Zero-delay in-memory caching (`resumePageCache`). |
| **`CandidateProfilePage.jsx`** | `/candidate/profile` | Professional Portfolio View: Lossless High-Resolution circular photo upload/delete, 16-field equal progress meter (6.25% per input), academic eligibility baseline, categorized skills management (Beginner/Intermediate/Advanced), and sanitized external URLs. |

---

## 4. ATS Scoring & Eligibility Matching Algorithms

The candidate's **Fit Score** is calculated centrally in `server/services/matching/matchingEngine.js`.

### 4.1. Strict Active Resume Rule
- **No Active Resume = No Fake Scores:** If `!activeResume || !activeResume.extractedData`, the matching engine returns `overallScore: null` and `hasActiveResume: false`.
- The UI suppresses scores completely and shows:
  - Find Jobs: `Resume Required for Fit Score`
  - Overview / Saved Jobs: `Resume Required`

### 4.2. 7-Criteria Weighted ATS Formula
When an active resume is present:
$$\text{Fit Score} = 0.35 \times \text{TechSkills} + 0.15 \times \text{Education} + 0.15 \times \text{Projects} + 0.10 \times \text{Experience} + 0.15 \times \text{Eligibility} + 0.05 \times \text{Certs} + 0.05 \times \text{PrefSkills}$$

| Criterion | Weight | Scoring Logic |
|---|:---:|---|
| **1. Required Technical Skills** | **35%** | Percentage of job's `requiredSkills` matched in resume extracted skills (using fuzzy alias matching: e.g. `JS` ↔ `JavaScript`, `K8s` ↔ `Kubernetes`, `Node` ↔ `Node.js`). |
| **2. Academic Education** | **15%** | Baseline: 70%. Degree match: +15%. CGPA ≥ minCGPA: +15% (max 100%). |
| **3. Project Portfolio Depth** | **15%** | Projects count from resume: 3+ projects = 100%, 2 projects = 85%, 1 project = 70%, 0 = 60%. |
| **4. Years of Experience** | **10%** | Resume work experience entries vs job's `minExperience`. If $\ge \text{minExp}$, 100%. Otherwise proportional. |
| **5. Mandatory Eligibility** | **15%** | `Eligible` = 100%, `Information Missing` = 75%, `Not Eligible` = 40%. |
| **6. Professional Certifications** | **5%** | 2+ certifications = 100%, 1 cert = 80%, 0 = 50%. |
| **7. Preferred / Bonus Skills** | **5%** | Proportion of `preferredSkills` matched in candidate resume skills. |

---

## 5. Candidate API Endpoints Specification

### 5.1. Candidate Overview (`/api/candidate/overview`)
- **`GET /api/candidate/overview`**: Authenticated (Candidate). Returns:
  - `profileCompletion`: Integer percentage (0–100%)
  - `stats`: `{ totalApplications, shortlisted, screening, interview, offers, rejected, withdrawn }`
  - `recommendedJobs`: Array of active jobs sorted by highest `matchScore` (Fit Score), with `hasActiveResume`, `eligibility`, and match explanations.
  - `careerProgress`: `{ careerReadinessScore, resumeAnalysisSummary, identifiedSkills, skillGaps, hasActiveResume }`
  - `upcomingActivities`: Upcoming interviews, screening notices, and unread messages.

### 5.2. Candidate Profile & Photo (`/api/candidate/profile*`)
- **`GET /api/candidate/profile`**: Returns full candidate record, categorized skills, social links, and `completionDetails` (16 milestones breakdown).
- **`PUT /api/candidate/profile`**: Updates headline, phone, location, workMode, bio, education, categorized skills, careerInterests, and social links. Synchronizes `candidateProfile.skills` flat array with `skillsCategorized`.
- **`POST /api/candidate/profile-photo`**: Multipart upload (JPG, PNG, WEBP up to 10MB). Stores lossless raw image in `uploads/profiles/`, updates `user.avatar` and `candidateProfile.profilePhoto`. Unlinks prior photo to prevent disk leak.
- **`DELETE /api/candidate/profile-photo`**: Unlinks physical file and resets avatar fields.

### 5.3. Job Discovery & Eligibility (`/api/jobs*`)
- **`GET /api/jobs`**: Query parameters: `search`, `company`, `location`, `workMode`, `department`, `jobType`, `minExperience`, `minSalary`, `skills`. If candidate token is present, enriches each job with `matchScore` (Fit Score), `hasActiveResume`, `eligibility`, `hasApplied`, `applicationStatus`, `isSaved`.
- **`GET /api/jobs/:id`**: Dedicated requisition details endpoint with organization profile, recruiter info, and candidate ATS match breakdown.
- **`GET /api/jobs/:id/eligibility`**: Direct candidate baseline eligibility check against `eligibleBranches`, `minCGPA`, `maxBacklogs`, and `minExperience`.

### 5.4. Application Submissions & Lifecycle (`/api/applications*`)
- **`POST /api/applications`**: Body: `{ jobId, candidateNote }`.
  - Enforces duplicate prevention (HTTP 409).
  - Enforces active resume presence (HTTP 400).
  - Enforces eligibility guard: rejects `Not Eligible` candidates (HTTP 403).
  - Creates immutable snapshot of `resumeSubmitted` (`url`, `fileName`, `version`, `extractedSkills`).
  - Increments `job.applicantsCount`.
- **`GET /api/applications/my`**: Lists all candidate applications with populated job details, status, stage history, and `matchScore`.
- **`GET /api/applications/:id`**: Detailed application view with complete audit trail, interview details, and offer status.
- **`GET /api/applications/:id/resume/download`**: Streams submitted snapshot resume file as attachment.
- **`GET /api/applications/:id/resume/preview`**: Streams submitted snapshot resume file inline for browser preview.
- **`PUT /api/applications/:id/withdraw`**: Body: `{ reason }`. Sets status to `Withdrawn`.
- **`PUT /api/applications/:id/interview`**: Body: `{ action: 'confirm' | 'reschedule', rescheduleReason }`. Updates `interview.confirmationStatus`.
- **`PUT /api/applications/:id/offer`**: Body: `{ action: 'accept' | 'decline', declineReason }`. Updates status to `Accepted` or `Declined`.

### 5.5. Shortlist & Saved Jobs (`/api/saved-jobs*`)
- **`GET /api/saved-jobs`**: Query parameter: `filter: 'all' | 'eligible' | 'high_match' | 'closing_soon' | 'already_applied'`.
- **`POST /api/saved-jobs/:jobId`**: Bookmarks job.
- **`DELETE /api/saved-jobs/:jobId`**: Removes bookmark.

### 5.6. Resume Intelligence & ATS (`/api/resumes*`)
- **`POST /api/resumes/upload`**: Multipart PDF/DOCX (max 10MB). Structural text extraction, Gemini AI extraction & career analysis, auto-activates version.
- **`GET /api/resumes/active`**: Fetches currently active resume document and extracted data.
- **`GET /api/resumes/versions`**: Returns all versions belonging to candidate.
- **`GET /api/resumes/:id`**: Single resume details with extracted entities.
- **`GET /api/resumes/:id/download`**: Downloads original file.
- **`GET /api/resumes/:id/preview`**: In-browser preview.
- **`PUT /api/resumes/:id/activate`**: Switches active version; syncs extracted skills with candidate profile.
- **`DELETE /api/resumes/:id`**: Deletes resume document. If active, requires `newActiveResumeId` unless it is the only resume. Preserves all application snapshots.
- **`GET /api/resumes/ats-match/:jobId`**: Computes transparent 7-criteria weighted scorecard against active resume.
- **`GET /api/resumes/skill-gaps`**: Query: `jobId`, `refresh`. Returns dynamic Gemini gap roadmap, projects, and official documentation links.
- **`GET /api/resumes/recommendations`**: Returns active database jobs ranked by ATS Fit Score.

### 5.7. Real-Time Messaging & Chat (`/api/messages*`)
- **`GET /api/messages/application/:applicationId`**: Conversation history between candidate and recruiter.
- **`POST /api/messages/application/:applicationId`**: Sends message. Emits Socket.IO `receive_message` and `notification` events.
- **`PUT /api/messages/read/:applicationId`**: Marks unread messages as read.
- **`POST /api/messages/document-submit/:messageId`**: Candidate submits requested document file.

---

## 6. Touchpoints & Integration Blueprint for the Recruiter Platform

When developing the **Recruiter Console (Part 6)**, the following key touchpoints link directly into the Candidate Platform:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       RECRUITER ↔ CANDIDATE INTERACTION                     │
├─────────────────────────────────────┬───────────────────────────────────────┤
│ Recruiter Action                    │ Candidate Platform Reaction           │
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 1. Recruiter creates/edits Job      │ • Immediately searchable in Find Jobs │
│    with required skills & criteria  │ • Real-time ATS Fit Score computed    │
│                                     │ • Eligibility checks enforced         │
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 2. Candidate submits application    │ • Appears in Recruiter Pipeline Kanban│
│                                     │ • Recruiter views Candidate Scorecard │
│                                     │ • Submitted Resume Snapshot accessible│
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 3. Recruiter moves stage:           │ • Stage badge updates on Applications │
│    (Shortlisted / Screening)        │ • Added to stageHistory audit trail   │
│                                     │ • Candidate receives notification     │
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 4. Recruiter schedules Interview:   │ • Candidate sees Interview card       │
│    (Round, Date, Time, Video Link)  │ • Actions: Confirm / Request Reschedule│
│                                     │ • Recruiter notified of candidate response│
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 5. Recruiter requests Document:     │ • Candidate sees inline file submit   │
│    (e.g. Degree certificate, payslip)│ • Candidate uploads file in chat      │
│                                     │ • Recruiter can review & approve file │
├─────────────────────────────────────┼───────────────────────────────────────┤
│ 6. Recruiter extends Offer:         │ • Formal Offer card unlocked in app   │
│    (Position, Salary, Details)      │ • Candidate actions: Accept / Decline │
│                                     │ • Updates application status in real-time│
└─────────────────────────────────────┴───────────────────────────────────────┘
```

---

## 7. Development & Runtime Reference

- **Frontend Client:** `http://localhost:5173`
- **Backend API Server:** `http://localhost:5000`
- **MongoDB Connection:** `mongodb://127.0.0.1:27017/talentflow` (with persistent local storage at `server/mongo-data/`)
- **API Health Check:** `GET http://localhost:5000/api/health`
- **Socket.IO:** Connected at server root (`http://localhost:5000`), listening on user rooms (`candidate_<id>`, `recruiter_<id>`, `application_<id>`).
