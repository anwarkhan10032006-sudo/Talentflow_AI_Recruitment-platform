# TALENTFLOW
**Connecting Talent. Creating Opportunities. Building Futures.**

> An enterprise-grade, full-stack, AI-powered talent acquisition, career development, and employee collaboration platform — built with React 18, Node.js, Express, MongoDB, and Google Gemini AI.

---

## Table of Contents

- [Project Overview](#project-overview)
  - [Project Title](#project-title)
  - [Problem Statement](#problem-statement)
  - [Project Objectives](#project-objectives)

- [Platform Features](#platform-features)
  - [Key Features](#key-features)
  - [Platform Ecosystem](#platform-ecosystem)
  - [Candidate Portal](#candidate-portal)
  - [Recruiter Portal](#recruiter-portal)
  - [Employee Portal](#employee-portal)
  - [User Workflows](#user-workflows)

- [Technical Architecture](#technical-architecture)
  - [Technology Stack](#technology-stack)
  - [System Architecture](#system-architecture)
  - [Frontend Architecture](#frontend-architecture)
  - [Backend Architecture](#backend-architecture)
  - [Database Architecture](#database-architecture)
  - [AI Integration](#ai-integration)
  - [Real-Time Communication](#real-time-communication)
  - [Project Directory Structure](#project-directory-structure)

- [Installation and Setup](#installation-and-setup)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Database Setup](#database-setup)
  - [Running Locally](#running-locally)

- [Build and Deployment](#build-and-deployment)
  - [Production Build](#production-build)
  - [Deployment Guide](#deployment-guide)

- [API and Security](#api-and-security)
  - [API Overview](#api-overview)
  - [Authentication and Authorization](#authentication-and-authorization)
  - [Security](#security)

- [Testing and Maintenance](#testing-and-maintenance)
  - [Testing](#testing)
  - [Troubleshooting](#troubleshooting)

- [Project Information](#project-information)
  - [Future Scope](#future-scope)
  - [License and Project Information](#license-and-project-information)

---

## 1. Project Title

# TALENTFLOW
**Connecting Talent. Creating Opportunities. Building Futures.**

Talentflow is an AI-driven, end-to-end recruitment and workforce development ecosystem. It bridges every stage of the employment lifecycle: candidate discovery, AI-assisted resume screening, multi-round interview coordination, formal offer negotiation, employee skill tracking, and collaborative project workspaces.

---

## 2. Project Overview

Talentflow is an enterprise-grade web application built to connect candidates, recruiters, and corporate employees under a **unified single user identity**.

Rather than treating hiring, onboarding, and internal mobility as separate systems, Talentflow integrates them into a seamless platform:
- **Candidates** discover jobs, analyze resumes with Google Gemini AI, inspect 7-criteria ATS fit scores, track multi-stage applications, and consult AI career guides.
- **Recruiters** publish requisitions, evaluate candidate dossiers, conduct multi-round interviews with scorecards, negotiate offers, and transition accepted candidates into active corporate employees with a single click.
- **Employees** monitor skills across 4 verification tiers on a dynamic radar chart, set milestone-driven goals, complete curated technical courses with interactive quizzes, and collaborate in organization-scoped workspaces featuring Kanban boards, task deliverables, and real-time team chat.

---

## 3. Problem Statement

Traditional talent platforms are severely fragmented:
1. **Isolated Tooling:** Job boards, applicant tracking systems, corporate HR portals, and project management tools operate in separate silos, requiring redundant accounts and manual data re-entry.
2. **Opaque Resume Screening:** Candidates receive generic rejections with zero insight into why their resume was rejected or how to close their skill gaps.
3. **Disjointed Onboarding:** When a candidate accepts an offer, their profile data and resume history are typically lost across disparate internal systems.
4. **Stagnant Career Growth:** Employees lack structured, evidence-backed skill development and direct pathways from individual learning to cross-functional team collaboration.

Talentflow solves these challenges by combining recruitment pipelines and workforce career development into a single continuous lifecycle.

---

## 4. Project Objectives

- **Unified Stakeholder Identity:** Enable a single authenticated user record to hold `candidate`, `recruiter`, and `employee` roles simultaneously with seamless in-app role switching.
- **Transparent ATS Scoring:** Provide verifiable, 7-criteria weighted ATS evaluation across skills, education, projects, experience, eligibility, certifications, and additional competencies.
- **Actionable Career Guidance:** Deliver AI-powered resume parsing, skill gap analysis, and verified learning recommendations to empower candidate growth.
- **Complete Requisition & Dossier Control:** Provide recruiters with candidate dossiers, interview schedules, offer negotiation tools, and one-click employee conversion.
- **100% Data Continuity:** Guarantee that an accepted candidate's profile, resume history, and application records are fully preserved upon transition to employee status.
- **Collaborative Project Workspaces:** Provide active employees with organization-isolated workspaces, team formation, Kanban task boards, file attachments, and real-time WebSocket messaging.

---

## 5. Key Features

| Capability | Description |
|---|---|
| **Multi-Role Single Identity** | One user account can hold `candidate`, `recruiter`, and `employee` roles with instant in-app switching. |
| **7-Criteria ATS Engine** | Transparent weighted scoring: Technical Skills (35%), Education (15%), Projects (15%), Eligibility (15%), Experience (10%), Certifications (5%), Additional Skills (5%). |
| **Dual-Mode AI Architecture** | Google Gemini API (`gemini-2.0-flash`) paired with a deterministic heuristic classifier (`semanticClassifier.js`) for zero-downtime offline execution. |
| **Immutable Application Snapshots** | Submitted resumes and ATS evaluation scores are frozen in `Application.resumeSubmitted` upon submission, preserving historical integrity. |
| **8-Stage Recruitment Pipeline** | Visual stepper tracking: `Applied` → `Shortlisted` → `Screening` → `Interview` → `Offer` → `Accepted` / `Declined` / `Rejected` / `Withdrawn` / `Offboarded`. |
| **Real-Time Collaboration** | Socket.IO-powered bidirectional chat for candidate-recruiter messaging and employee team workspace channels. |
| **Candidate-to-Employee Conversion** | One-click promotion grants employee access while preserving candidate history; clean offboarding revokes access without data loss. |
| **Curated Learning Hub** | Role-aware technical courses, authoritative documentation links, interactive skill quizzes, and an AI Learning Tutor. |
| **Kanban Project Workspace** | Team formation, project task management across 5 workflow columns, deliverable attachments, and peer reviews. |

---

## 6. Platform Ecosystem

Talentflow brings three primary stakeholder portals together under a unified architecture:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            TALENTFLOW ECOSYSTEM                             │
├──────────────────────┬───────────────────────────────┬──────────────────────┤
│   CANDIDATE PORTAL   │       RECRUITER CONSOLE       │    EMPLOYEE HUB      │
│     (/candidate/*)   │        (/recruiter/*)         │    (/employee/*)     │
├──────────────────────┼───────────────────────────────┼──────────────────────┤
│ • Overview Dashboard │ • Executive Overview          │ • My Overview        │
│ • Find Jobs & Search │ • Open Positions (Jobs CRUD)  │ • My Development     │
│ • Applications Track │ • Job Management Workspace    │ • Learning Hub       │
│ • Saved Jobs         │ • Candidates Directory        │ • My Workspace       │
│ • Resume & Job Fit   │ • Candidate Dossier (5 Tabs)  │ • Profile & Resume   │
│ • Candidate Profile  │ • Multi-Round Interviews      │ • Dynamic Skill      │
│ • 7-Criteria ATS     │ • Organization Management     │   Radar Chart        │
│ • AI Career Advice   │ • Reports & Analytics (CSV)   │ • Kanban & Team Chat │
└──────────────────────┴───────────────────────────────┴──────────────────────┘
```

---

## 7. Candidate Portal

**Route Prefix:** `/candidate/*` | **Layout:** `CandidateLayout.jsx`

- **Candidate Overview (`/candidate`):** KPI summary cards (applications, interviews, offers, profile completion), recent application statuses, and recommended jobs.
- **Find Jobs (`/candidate/jobs`):** Job search with faceted filters (type, work mode, salary, experience, department), automated eligibility checks, and real-time ATS match scores.
- **Applications (`/candidate/applications`):** Stage-by-stage application tracking with visual stepper, timeline history, interview details, and offer review/negotiation.
- **Saved Jobs (`/candidate/saved`):** Bookmarking system for prospective opportunities with one-click application conversion.
- **Resume & Job Fit (`/candidate/resume`):** Drag-and-drop resume upload (PDF/DOCX), AI extraction, 7-criteria ATS scoring against any active job, skill gap roadmaps, and multi-version document management.
- **Candidate Profile (`/candidate/profile`):** Personal details, headline, bio, categorized skills with proficiency levels, academic history, validated social links (GitHub, LinkedIn, LeetCode, Portfolio), and circular photo upload.

*Documentation:* [`client/src/pages/candidate/README.md`](client/src/pages/candidate/README.md)

---

## 8. Recruiter Portal

**Route Prefix:** `/recruiter/*` | **Layout:** `RecruiterLayout.jsx`

- **Recruiter Overview (`/recruiter`):** Executive KPI dashboard displaying open positions, total applicants, scheduled interviews, extended offers, and throughput metrics.
- **Open Positions (`/recruiter/jobs`):** Requisition management interface to create, edit, publish, pause, or close job postings with custom eligibility rules.
- **Job Management (`/recruiter/jobs/:id`):** Single-requisition workspace with applicant funnel and quick stage transitions.
- **Candidates Directory (`/recruiter/candidates`):** Searchable organization candidate database with ATS score filtering, bulk stage transitions, and side-by-side candidate comparison.
- **Candidate Dossier (`/recruiter/candidates/:applicationId`):** In-depth 5-tab applicant dossier featuring resume preview/download, 7-criteria breakdown, private recruiter notes, Socket.IO messaging, interview scheduling and scorecards, formal offer extension, rejection with learning resources, candidate-to-employee conversion, and one-click offboarding.
- **Interviews (`/recruiter/interviews`):** Central interview calendar, round creation with video conference links, reschedule request reviews, and feedback scorecards.
- **Organization (`/recruiter/organization`):** Company profile management, employee directory, token-based invitations, and department/team management.
- **Reports & Analytics (`/recruiter/reports`):** Hiring funnel conversion metrics, ATS score distribution bar charts, and CSV report export.
- **Recruiter Settings (`/recruiter/settings`):** Recruiter profile, credentials, and notification settings.

*Documentation:* [`client/src/pages/recruiter/README.md`](client/src/pages/recruiter/README.md)

---

## 9. Employee Portal

**Route Prefix:** `/employee/*` | **Layout:** `EmployeeLayout.jsx`

- **My Overview (`/employee`):** Corporate profile summary, 10-point dynamic skill radar across 4 verification tiers (`Demonstrated`, `Applied`, `Learning`, `Target`), career milestones, and activity feed.
- **My Development (`/employee/development`):** Career goals CRUD with granular sub-milestones, personal projects portfolio, dynamic skill matrix, development history log, and Gemini AI Career Assistant.
- **Learning Hub (`/employee/learning`):** Curated technical course catalog, self-paced progress logging, interactive multiple-choice skill quizzes, and Gemini AI Learning Tutor.
- **My Workspace (`/employee/workspace`):** Intra-organization team creation, colleague discovery, team invitations, collaborative projects, 5-column Kanban task boards, work deliverable submissions, peer reviews, file attachments, real-time team chat, and Gemini AI Project Architect.
- **Employee Profile & Resume:** Manages corporate designation, skills inventory, and resume version synchronization.

*Documentation:* [`client/src/pages/employee/README.md`](client/src/pages/employee/README.md)

---

## 10. User Workflows

### Candidate Journey
```mermaid
flowchart LR
    A["Register Account"] --> B["Unified Login"]
    B --> C["Complete Profile"]
    C --> D["Upload Resume"]
    D --> E["AI Parsing & Skill Taxonomies"]
    E --> F["Browse Jobs with ATS Scores"]
    F --> G["Apply to Job"]
    G --> H["Track Pipeline Stages"]
    H --> I["Interview Round"]
    I --> J["Receive Formal Offer"]
    J --> K["Accept Offer"]
    K --> L["Convert to Employee"]
```

### Recruiter Journey
```mermaid
flowchart LR
    A["Register Recruiter"] --> B["Auto-Provision Org"]
    B --> C["Create Job Requisition"]
    C --> D["Publish Job"]
    D --> E["Review ATS-Ranked Applicants"]
    E --> F["Shortlist Candidates"]
    F --> G["Schedule Interviews"]
    G --> H["Submit Scorecard"]
    H --> I["Extend Formal Offer"]
    I --> J["Candidate Accepts"]
    J --> K["Activate as Employee"]
```

### Employee Journey
```mermaid
flowchart LR
    A["Candidate Hired"] --> B["Employee Role Activated"]
    B --> C["Access Employee Portal"]
    C --> D["Skill Radar Visualization"]
    D --> E["Set Career Goals"]
    E --> F["Complete Learning Courses"]
    F --> G["Form or Join Team"]
    G --> H["Create Team Project"]
    H --> I["Kanban Task Execution"]
    I --> J["Real-Time Team Chat"]
```

---

## 11. Technology Stack

### Frontend
- **React 18.3.1:** Component-based UI framework
- **Vite 5.4.11:** Development server and production bundler
- **React Router 6.28.1:** Declarative routing and role-based guards
- **Tailwind CSS 3.4.17:** Responsive styling with custom design tokens
- **Axios 1.7.9:** HTTP client with Bearer interceptors and environment baseURL
- **Socket.IO Client 4.8.1:** Real-time WebSocket communication
- **Lucide React 0.473.0:** Icon set
- **Recharts 2.15.0:** Data visualizers (radar chart, bar charts)
- **Framer Motion 11.18.2:** UI animations and modals

### Backend
- **Node.js ≥ 18:** JavaScript runtime
- **Express.js 4.21.2:** REST API framework
- **Socket.IO 4.8.1:** WebSocket event server
- **Mongoose 8.9.5:** MongoDB object modeling
- **bcryptjs 2.4.3:** Password hashing (12 salt rounds)
- **jsonwebtoken 9.0.2:** Stateless JWT authentication
- **Multer 1.4.5-lts.1:** File upload handling
- **pdf-parse 1.1.1 & mammoth 1.8.0:** PDF and DOCX text extraction
- **tesseract.js 7.0.0:** OCR fallback for scanned resumes
- **cors 2.8.5 & dotenv 16.4.7:** Cross-origin handling and environment configuration

### Database & AI
- **MongoDB 6.0+:** Document database (local storage in `server/mongo-data` or MongoDB Atlas)
- **Google Gemini API:** `gemini-2.0-flash` for resume extraction and chat assistants
- **Semantic Classifier:** Deterministic regex-based classification fallback (`semanticClassifier.js`)

---

## 12. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            REACT 18 FRONTEND SPA                            │
│           Candidate Portal  │  Recruiter Console  │  Employee Hub           │
│                   Vite Dev Server (Port 5173) / dist/                       │
└──────────────────────┬───────────────────────────────┬──────────────────────┘
                       │ Axios HTTP REST               │ WebSocket (Socket.IO)
                       ▼                               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          EXPRESS.JS BACKEND (Port 5000)                     │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Middlewares: Multi-origin CORS, express.json, /uploads static, protect│  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────┐  ┌────────────────────────┐  ┌──────────────┐  │
│  │ 12 Route Modules        │  │ 17 REST Controllers    │  │ Sockets Hub  │  │
│  │ /api/auth, /api/jobs... │  │ Business Logic, Data   │  │ App & Team   │  │
│  │                         │  │ Validation, Responses  │  │ Rooms        │  │
│  └─────────────────────────┘  └────────────────────────┘  └──────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Domain Services: Gemini AI, 7-Criteria Matching Engine, Notifications │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────────────┬──────────────────────┘
                       │ Mongoose ODM                  │ REST / HTTPS
                       ▼                               ▼
        ┌─────────────────────────────┐        ┌──────────────────────────────┐
        │       MONGODB DATABASE      │        │      GOOGLE GEMINI API       │
        │     18 Collection Schemas   │        │     gemini-2.0-flash Model   │
        └─────────────────────────────┘        └──────────────────────────────┘
```

*Detailed Architecture Reference:* [`docs/architecture/README.md`](docs/architecture/README.md)

---

## 13. Frontend Architecture

- **SPA Router:** `client/src/App.jsx` registers public routes (`/login`, `/register`, `/design-system`) and protected portal routes (`/candidate/*`, `/recruiter/*`, `/employee/*`).
- **Route Guarding:** `ProtectedRoute.jsx` checks the user's `roles` array from `AuthContext`, redirecting unauthenticated or unauthorized users.
- **Centralized API Client:** `client/src/services/api.js` provides an Axios instance using `import.meta.env.VITE_API_URL || '/api'`, with Bearer interceptors and automatic 401 redirect handling.
- **UI Primitives:** 13 reusable UI elements in `client/src/components/ui/` (`Badge`, `Button`, `Card`, `Modal`, `Table`, `Tabs`, `Toast`, etc.).

---

## 14. Backend Architecture

- **Entry & Assembly:** `server/server.js` delegates directly to `server/app.js`.
- **Modular Sockets:** Real-time event handling is isolated in `server/sockets/index.js`, managing application chat and authenticated team channels.
- **Middleware Chain:** `protect()` verifies the JWT signature and loads the active user; `authorize()`, `requireRecruiter()`, and `requireEmployee()` enforce permissions.
- **Controller Layer:** 17 controller modules handle HTTP requests, input validation, and database operations.

---

## 15. Database Architecture

Talentflow defines 18 Mongoose models:

| Model | Collection | Primary Responsibility | Key Relationships |
|---|---|---|---|
| `User` | `users` | Unified account identity, credentials, and role profiles. | References `Organization`. Embeds `candidateProfile`, `recruiterProfile`, `employeeProfile`. |
| `Organization` | `organizations` | Corporate employer entity and settings. | Referenced by `User`, `Job`, `Team`, `TeamProject`. |
| `Job` | `jobs` | Job requisitions, required skills, eligibility rules, and salary. | References `User` (recruiter), `Organization`. |
| `Application` | `applications` | Candidate job submissions, frozen resume snapshots, and pipeline history. | References `Job`, `User` (candidate), `User` (recruiter). Embeds `offer`, `interview`. |
| `Resume` | `resumes` | Versioned uploaded resumes with extracted skills and AI analysis. | References `User`. |
| `SavedJob` | `savedjobs` | Candidate-bookmarked job opportunities. | References `User`, `Job`. Compound unique index on `(user, job)`. |
| `Interview` | `interviews` | Scheduled multi-round interview records and scorecards. | References `Application`, `Job`, `User` (candidate), `User` (recruiter), `Organization`. |
| `Message` | `messages` | Application-scoped recruiter-candidate communication. | References `Application`, `User` (sender), `User` (recipient). |
| `Notification` | `notifications` | In-app user notification records. | References `User` (recipient). |
| `EmployeeInvitation` | `employeeinvitations` | Recruiter-issued email invitations to join an organization. | References `Organization`. |
| `Team` | `teams` | Intra-organization collaborative employee teams. | References `Organization`, `User` (leader), `User` (members). |
| `TeamInvitation` | `teaminvitations` | Team membership invitations. | References `Team`, `Organization`, `User` (inviter), `User` (invitee). |
| `TeamProject` | `teamprojects` | Collaborative initiatives established under a team. | References `Team`, `Organization`, `User` (createdBy). |
| `ProjectTask` | `projecttasks` | Kanban tasks, workflow states, file attachments, and peer reviews. | References `TeamProject`, `Team`, `User` (assignee), `User` (createdBy). |
| `TeamMessage` | `teammessages` | Real-time workspace chat messages. | References `Team`, `TeamProject` (optional), `User` (sender). |
| `DevelopmentGoal` | `developmentgoals` | Employee career goals and milestone completion tracking. | References `User`, `Organization`. |
| `PersonalProject` | `personalprojects` | Self-directed personal side-projects. | References `User`, `Organization`. |
| `LearningProgress` | `learningprogresses` | Course enrollments, logged hours, and assessment results. | References `User`, `Organization`. |

---

## 16. AI Integration

- **Dual-Mode Processing:** When `GEMINI_API_KEY` is present, the server routes extracted text and user prompts to the Gemini REST API (`gemini-2.0-flash`). If absent or offline, `semanticClassifier.js` activates local heuristic parsing.
- **Resume Information Extraction:** Parses technical skills, education, GPA, years of experience, and certifications.
- **7-Criteria ATS Matching:** Transparent weighted scoring model evaluating technical skills, education, projects, eligibility, experience, certifications, and additional skills.
- **Skill Gap Roadmaps:** Maps missing qualifications to verified documentation URLs (MDN, Node.js, Python, Docker, etc.).
- **Conversational Assistants:** AI Career Assistant, AI Learning Tutor, and AI Project Architect.

---

## 17. Real-Time Communication

Socket.IO binds directly to the HTTP server in `server/app.js`:
- **Application Chat (`applicationId`):** Direct communication between candidate and recruiter.
- **Push Notifications (`userId`):** Instant notifications for interview updates and offer decisions.
- **Team Collaboration (`team_<teamId>`):** Real-time team channels with server-side authorization verifying membership before admission.

---

## 18. Project Directory Structure

```text
Talentflow_AI_Recruitment-platform/
│
├── client/                               # React 18 + Vite Frontend SPA
│   ├── public/                           # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── navigation/               # DashboardHeader, Sidebar, Navbar, Footer
│   │   │   ├── ui/                       # 13 Reusable UI primitives
│   │   │   └── ProtectedRoute.jsx        # Role-based route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx           # Global authentication and session state
│   │   │   └── ThemeContext.jsx          # Light/dark theme state
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx            # Unauthenticated auth wrapper
│   │   │   ├── CandidateLayout.jsx       # Candidate portal layout shell
│   │   │   ├── RecruiterLayout.jsx       # Recruiter console layout shell
│   │   │   └── EmployeeLayout.jsx        # Employee hub layout shell
│   │   ├── pages/
│   │   │   ├── auth/                     # LoginPage.jsx, RegisterPage.jsx
│   │   │   ├── candidate/                # 6 Candidate portal views
│   │   │   ├── recruiter/                # 9 Recruiter console views
│   │   │   ├── employee/                 # 6 Employee hub views
│   │   │   └── DesignSystemShowcase.jsx  # Design system preview (/design-system)
│   │   ├── services/
│   │   │   ├── api.js                    # Base Axios client with environment URL
│   │   │   ├── candidateService.js       # Candidate API helpers
│   │   │   ├── recruiterService.js       # Recruiter API helpers
│   │   │   └── employeeService.js        # Employee API helpers
│   │   ├── App.jsx                       # Route tree and layout declarations
│   │   ├── index.css                     # Tailwind CSS tokens
│   │   └── main.jsx                      # React DOM mount point
│   ├── .env.example                      # Client environment variable template
│   ├── index.html                        # SPA HTML template
│   ├── package.json                      # Client package configuration
│   ├── vite.config.js                    # Vite bundler and reverse proxy
│   └── README.md
│
├── server/                               # Node.js + Express Backend REST API
│   ├── config/
│   │   ├── db.js                         # MongoDB connection configuration
│   │   └── jwt.js                        # JWT signing and verification
│   ├── controllers/                      # 17 REST controllers
│   ├── middleware/
│   │   └── auth.js                       # protect, authorize, requireRecruiter, requireEmployee
│   ├── models/                           # 18 Mongoose data schemas
│   ├── routes/                           # 12 Express API router modules
│   ├── services/                         # Domain calculation services (ai, matching, etc.)
│   ├── sockets/                          # Modular Socket.IO event handlers
│   │   ├── index.js
│   │   └── README.md
│   ├── utils/
│   │   ├── seedData.js                   # Development database seeder (npm run seed)
│   │   └── urlValidator.js              # URL sanitization and validation
│   ├── uploads/                          # Local Multer file storage
│   ├── scripts/                          # Automated verification suites and DB utilities
│   ├── backup/                           # JSON snapshots of database collections
│   ├── app.js                            # Express app, middleware, and route assembly
│   ├── server.js                         # Application entry point
│   ├── package.json                      # Server package configuration
│   └── README.md
│
├── docs/                                 # Platform Technical Documentation
│   ├── architecture/
│   │   └── README.md                     # Comprehensive architecture specification
│   ├── deployment/
│   │   └── README.md                     # Production deployment and infrastructure guide
│   ├── candidate.md                      # Detailed candidate specification
│   └── README.md                         # Documentation index
│
├── start_all.ps1                         # One-click startup script (PowerShell)
├── .env.example                          # Server environment variable template
├── .gitignore                            # Git exclusion rules
├── package.json                          # Workspace root configuration
├── DEVELOPMENT_PROGRESS.md               # Milestone tracking log
├── PROJECT_SPECIFICATION.md             # Original technical requirements
└── README.md                             # Platform master documentation (this file)
```

---

## 19. Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd Talentflow_AI_Recruitment-platform

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

---

## 20. Prerequisites

- **Node.js:** v18.0.0 or higher (`node -v`)
- **npm:** v9.0.0 or higher (`npm -v`)
- **MongoDB:** Active MongoDB instance (local port 27017 or MongoDB Atlas URI)
- **Google Gemini API Key:** Optional (local heuristic fallback activates if omitted)

---

## 21. Environment Configuration

Copy the environment templates and configure your settings:

### Backend Configuration (`server/.env`)
```bash
cp .env.example server/.env
```
Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/talentflow
JWT_SECRET=talentflow_super_secret_jwt_key_2026_unified_auth
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=
```

### Frontend Configuration (`client/.env`)
```bash
cp client/.env.example client/.env
```
Edit `client/.env`:
```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 22. Database Setup

1. **Local MongoDB:** Start your local MongoDB daemon:
   ```bash
   mongod --dbpath <path-to-data-directory>
   ```
2. **MongoDB Atlas (Production):** Provide your Atlas connection string in `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/talentflow?retryWrites=true&w=majority
   ```
3. **Optional Database Seeding:** Seed initial sample job requisitions:
   ```bash
   cd server
   npm run seed
   ```

---

## 23. Running Locally

### Option A: One-Click Startup (PowerShell)
```powershell
.\start_all.ps1
```

### Option B: Concurrent Startup (npm)
```bash
# From the project root
npm run dev
```

### Option C: Two Separate Terminals

**Terminal 1 — Backend (Port 5000):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (Port 5173):**
```bash
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser. The application opens directly to `/login`.

---

## 24. Production Build

Compile the optimized client bundle:
```bash
# From monorepo root
npm run build

# Or directly in client
cd client
npm run build
```
The compiled static assets are generated in `client/dist/`. Preview locally with `npm run preview`.

---

## 25. Deployment Guide

See [`docs/deployment/README.md`](docs/deployment/README.md) for detailed instructions on:
- Decoupled cloud hosting (Vercel frontend + Render/Railway/AWS backend).
- MongoDB Atlas configuration.
- Persistent upload volume setup (`server/uploads/`).
- Multi-origin CORS and Socket.IO WebSocket configuration.
- Health checks and load balancer probes (`GET /api/health`).

---

## 26. API Overview

All API endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Route Group | Base Path | Key Capabilities |
|---|---|---|
| **Health** | `GET /api/health` | Service uptime and status checks. |
| **Auth** | `/api/auth` | Register, login, `/me`, update profile, role switching (`/switch-role`). |
| **Jobs** | `/api/jobs` | Public listings, search, filters, eligibility checks. |
| **Applications** | `/api/applications` | Apply, `/my` applications, resume downloads, withdraw, offer responses. |
| **Saved Jobs** | `/api/saved-jobs` | Bookmark, retrieve, and delete saved jobs. |
| **Resumes** | `/api/resumes` | Upload, versioning, ATS match, skill gaps, recommendations. |
| **Messages** | `/api/messages` | Application-level recruiter↔candidate chat. |
| **Candidate** | `/api/candidate` | Overview statistics, profile details, avatar uploads. |
| **Recruiter** | `/api/recruiter` | Candidate directory, dossiers, jobs CRUD, interviews, offers, conversion, offboarding, CSV reports. |
| **Employee Overview** | `/api/employee/overview` | KPI dashboard and dynamic skill radar metrics. |
| **Employee Development** | `/api/employee/development` | Career goals CRUD, milestones, personal projects, AI Career Assistant. |
| **Employee Learning** | `/api/employee/learning` | Curated courses, progress tracking, skill quizzes, AI Learning Tutor. |
| **Employee Workspace** | `/api/employee/workspace` | Teams, colleague discovery, projects, Kanban tasks, attachments, chat, AI Project Architect. |

---

## 27. Authentication and Authorization

### Unified Identity & Role Model
- Users register initially as a **Candidate** or a **Recruiter**.
- When an accepted candidate is hired, the recruiter clicks **"Confirm & Activate as Employee"**.
- The existing user document is updated: `roles` gains `'employee'`, `employeeProfile` is initialized with company metadata, and access to `/employee/*` is immediately activated.
- Historical candidate profile data, applications, and uploaded resumes remain 100% intact.
- Multi-role users switch active contexts via `PUT /api/auth/switch-role` without logging out.

### Clean Offboarding
- If an employee departs, the recruiter clicks **"Offboard"** on the candidate dossier.
- The user's `employeeProfile.status` becomes `'Inactive'`.
- Access to `/api/employee/*` is immediately revoked via `requireEmployee` middleware (`HTTP 403`).
- The historical candidate account remains active for future opportunities.

---

## 28. Testing

### Automated Authentication Test Suite
```bash
# From monorepo root
npm test

# Or from server
cd server
npm test
```
Executes `server/scripts/test_auth_phase5.js` with 10 comprehensive assertion checks covering registration, login, JWT validation, role switching, and session persistence.

### Verification Scripts
| Script | Command | Purpose |
|---|---|---|
| Recruiter Pipeline | `node server/scripts/verify_recruiter_complete.js` | Audits recruiter endpoints, candidate stages, and dossier updates. |
| Employee Portal | `node server/scripts/test_part7_employee_portal.js` | Validates employee goals, learning progress, and workspace tasks. |
| Document Extraction | `node server/scripts/run_document_pipeline_verification.js` | Tests PDF and DOCX extraction pipelines. |
| Semantic Classifier | `node server/scripts/run_semantic_extraction_verification.js` | Tests skill classification and academic grade extraction accuracy. |

---

## 29. Security

- **Password Hashing:** Passwords hashed with bcrypt (12 salt rounds) via Mongoose pre-save hooks. Passwords are never returned in queries (`select: false`).
- **Stateless JWT Authorization:** Tokens signed with HMAC SHA-256 passed via `Authorization: Bearer <token>`.
- **Role & Tenant Enforcement:** Every protected route passes through `protect` and role-specific guards (`authorize`, `requireRecruiter`, `requireEmployee`). Organization resources enforce tenant isolation.
- **File Upload Safeguards:** Multer validates MIME types (PDF, DOCX, images) with strict 10 MB caps. Files are stored with sanitized, uniquely hashed names.
- **WebSocket Room Security:** Socket handlers verify team membership against the database before granting admission to `team_<teamId>` rooms.
- **CORS Protection:** Configured to whitelist authorized client origins (`CLIENT_URL`).

---

## 30. Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB daemon is not running locally. | Start your MongoDB service (`mongod`) or configure `MONGODB_URI` in `server/.env`. |
| `401 Unauthorized` on API requests | Expired or missing JWT token. | Log out and log back in to refresh your session. Ensure `JWT_SECRET` matches across restarts. |
| `403 Forbidden` on Employee Portal | User lacks `employee` role or has `'Inactive'` status. | Ensure the candidate has been converted by a recruiter or has an active employee account. |
| Blank page on `localhost:5173` | Frontend cannot reach backend API proxy. | Ensure the backend server is running on port 5000 before launching the Vite dev server. |
| Resume upload fails with format error | File format or size rejected by Multer. | Ensure the resume is in `.pdf` or `.docx` format and does not exceed 10 MB. |
| Gemini API error in console | Missing or invalid `GEMINI_API_KEY`. | Verify the key in `server/.env`. The application automatically falls back to heuristic processing if left blank. |

---

## 31. Future Scope

Planned enhancements for future development cycles:
- **Email & Calendar Integrations:** Automated calendar invitations via Google Calendar / Outlook and transactional email notifications via SendGrid.
- **Native Video Conferencing:** Embedded WebRTC video interviewing directly within the application workspace.
- **Admin Super-Console:** Organization management and platform-wide user auditing for system administrators.
- **Automated Resume PDF Builder:** Generation and export of formatted PDF resumes from verified profile data.
- **Predictive Hiring Analytics:** Machine learning models for predicting hiring velocity and long-term retention.

---

## 32. License and Project Information

**TALENTFLOW Platform © 2026. All rights reserved.**

- **Architecture:** Full-Stack AI Recruitment & Workforce Development Platform
- **Designation:** Academic Capstone & Technical Demonstration Project
- **Lead Developer & Maintainer:** Talentflow Engineering Team
