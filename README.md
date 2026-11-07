# TALENTFLOW
**Connecting Talent. Creating Opportunities. Building Futures.**

Talentflow is an enterprise-grade, full-stack, AI-powered talent acquisition, career development, and employee collaboration platform. It bridges the entire employment lifecycle—from candidate job discovery and AI-assisted ATS resume screening, to recruiter pipeline management and offer negotiation, through to employee career development, learning tracks, and cross-functional team project workspaces.

---

## 🌟 Ecosystem Overview

Talentflow connects three core stakeholder portals under a unified architecture and single user identity:

1. **Candidate Portal (`/candidate/*`):**
   - Intelligent job discovery with multi-parameter filtering (type, department, salary, experience, remote).
   - Real-time ATS match scoring and skill gap analysis against job requisitions.
   - Stage-by-stage recruitment tracking (`Applied` → `Shortlisted` → `Screening` → `Interview` → `Offer` → `Accepted`).
   - AI-powered resume parsing (PDF/DOCX), automatic skill classification, and multi-version document management.
   - Comprehensive profile management with verified credentials, skills, portfolio links, and completion tracking.

2. **Recruiter Console (`/recruiter/*`):**
   - Executive recruitment dashboard with live pipeline metrics, interview schedules, and applicant volumes.
   - Requisition lifecycle management (drafting, publishing, editing, archiving job posts).
   - Candidate Directory with 7-criteria ATS filters, resume previews, and AI semantic scores.
   - Deep Applicant Dossier (`CandidateDetailPage.jsx`) with 6-step recruitment pipeline stepper, interview logs, formal offer extension, candidate rejection, and one-click employee conversion or offboarding.
   - Multi-round interview coordination with video conference links and candidate rescheduling requests.
   - Real-time recruitment reports and hiring throughput analytics.

3. **Employee Hub & Collaboration Workspace (`/employee/*`):**
   - **Personal Career Development:** Dynamic Skill Radar with 4-tier evidence categorization, milestone-driven career goals, personal projects, and AI Career Assistant.
   - **Learning Hub:** Curated technical courses, skill assessments, interactive quizzes, assignments, and integrated AI Learning Assistant.
   - **Collaborative Project Workspace:** Organization-restricted colleague discovery, team creation, team project management, Kanban task boards, file attachments, and real-time team chat.
   - **Dual-Role Mobility:** Seamless in-app workspace switching for hired candidates transitioning into active employees.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, JavaScript (ES6+), Tailwind CSS, React Router v6, Lucide React, Recharts, Axios, Socket.IO Client.
- **Backend:** Node.js, Express.js (Modular REST API architecture).
- **Real-Time Layer:** Socket.IO (instant team chat, pipeline updates, and in-app notifications).
- **Database:** MongoDB & Mongoose (with embedded in-memory fallback for zero-configuration development).
- **Authentication:** JWT (JSON Web Tokens) with Bearer interceptors & bcrypt (12 salt rounds).
- **AI & Document Processing:** Google Gemini API integration, local heuristic semantic classifiers, `pdf-parse`, `mammoth` (DOCX), and Tesseract OCR.
- **File Management:** Multer with strict MIME validation, unique hashing, and secure access boundaries.

---

## 📁 Clean Project Directory Structure

```
Talentflow_AI_Recruitment-platform/
├── client/                               # Frontend Single Page Application (React 18 + Vite)
│   ├── dist/                             # Compiled production bundle (npm run build)
│   ├── src/
│   │   ├── components/
│   │   │   ├── navigation/               # DashboardHeader, Navbar, Sidebar, Footer
│   │   │   └── ui/                       # Reusable UI primitives (Badge, Button, Card, Modal, Table, etc.)
│   │   ├── context/                      # Global state providers (AuthContext, ThemeContext)
│   │   ├── layouts/                      # Layout wrappers (AuthLayout, CandidateLayout, RecruiterLayout, EmployeeLayout)
│   │   ├── pages/
│   │   │   ├── auth/                     # LoginPage, RegisterPage
│   │   │   ├── candidate/                # ApplicationsPage, CandidateOverviewPage, CandidateProfilePage, FindJobsPage, ResumeJobFitPage, SavedJobsPage
│   │   │   ├── recruiter/                # CandidateDetailPage, CandidatesPage, InterviewsPage, JobManagementPage, OpenPositionsPage, OrganizationPage, RecruiterOverviewPage, RecruiterSettingsPage, ReportsPage
│   │   │   └── employee/                 # MyOverviewPage, MyDevelopmentPage, LearningHubPage, MyWorkspacePage, EmployeeProfilePage, EmployeeResumePage
│   │   ├── services/                     # API clients (api.js, candidateService.js, recruiterService.js, employeeService.js)
│   │   ├── App.jsx                       # Route tree, auth guards & direct /login bootstrap
│   │   ├── index.css                     # Tailwind design tokens & base styling
│   │   └── main.jsx                      # React DOM application mount
│   ├── index.html                        # Single-page HTML document
│   ├── package.json                      # Client dependencies & build scripts
│   ├── tailwind.config.js                # Custom Tailwind theme tokens
│   ├── vite.config.js                    # Vite bundler & reverse proxy configuration
│   └── README.md                         # Detailed client documentation
│
├── server/                               # Backend REST API Server (Node.js + Express)
│   ├── backup/                           # Bit-for-bit JSON database backups
│   ├── config/                           # Database (db.js) and JWT (jwt.js) configurations
│   ├── controllers/                      # Business logic controllers (auth, job, application, resume, recruiter, employee, etc.)
│   ├── middleware/                       # JWT auth, role validation (requireEmployee), and Multer upload guards
│   ├── models/                           # 18 Mongoose data models (User, Job, Application, Resume, Team, ProjectTask, etc.)
│   ├── mongo-data/                       # Persistent local MongoDB database storage
│   ├── routes/                           # Modular Express API routers mounted at /api/*
│   ├── scripts/                          # Backup utilities, auth test suites, and audit runners
│   ├── services/                         # Domain calculation services (AI, analytics, document, matching, notifications, resume)
│   │   ├── ai/                           # Gemini API client & semantic classifier
│   │   ├── analytics/                    # Platform metrics calculation
│   │   ├── document/                     # PDF/DOCX text extraction
│   │   ├── matching/                     # ATS 7-criteria weighted matching engine
│   │   ├── notifications/                # Real-time event dispatches
│   │   └── resume/                       # End-to-end resume ingestion pipeline
│   ├── uploads/                          # Local storage for resumes, avatars, and project attachments
│   ├── utils/                            # Shared helpers (seedData.js, urlValidator.js)
│   ├── app.js                            # Express app assembly, middleware, and route registrations
│   ├── server.js                         # HTTP server, Socket.IO binding & database connection
│   ├── package.json                      # Server dependencies & operational scripts
│   └── README.md                         # Detailed backend documentation
│
├── DEVELOPMENT_PROGRESS.md               # Continuous audit logs & milestone progress tracker
├── PROJECT_SPECIFICATION.md              # Original platform technical specifications
├── package.json                          # Root workspace configuration
└── README.md                             # Platform master documentation (this file)
```

---

## 📚 Directory-Level Documentation Guide

Every functional directory across the platform contains a dedicated, standardized `README.md` file adhering to the 4-part structure (**Purpose**, **Contents**, **How It Works**, **Important Notes**):

| Domain | Folder Path | Documentation Link |
| :--- | :--- | :--- |
| **Client Root** | `client/` | [client/README.md](file:///client/README.md) |
| **Client Source** | `client/src/` | [client/src/README.md](file:///client/src/README.md) |
| **UI Components** | `client/src/components/` | [components/README.md](file:///client/src/components/README.md) |
| **Navigation** | `client/src/components/navigation/` | [navigation/README.md](file:///client/src/components/navigation/README.md) |
| **Atomic UI Primitives** | `client/src/components/ui/` | [ui/README.md](file:///client/src/components/ui/README.md) |
| **Global State Contexts** | `client/src/context/` | [context/README.md](file:///client/src/context/README.md) |
| **Layout Shells** | `client/src/layouts/` | [layouts/README.md](file:///client/src/layouts/README.md) |
| **All Page Views** | `client/src/pages/` | [pages/README.md](file:///client/src/pages/README.md) |
| **Auth Pages** | `client/src/pages/auth/` | [pages/auth/README.md](file:///client/src/pages/auth/README.md) |
| **Candidate Portal** | `client/src/pages/candidate/` | [pages/candidate/README.md](file:///client/src/pages/candidate/README.md) |
| **Recruiter Console** | `client/src/pages/recruiter/` | [pages/recruiter/README.md](file:///client/src/pages/recruiter/README.md) |
| **Employee Portal** | `client/src/pages/employee/` | [pages/employee/README.md](file:///client/src/pages/employee/README.md) |
| **Client Transport API** | `client/src/services/` | [services/README.md](file:///client/src/services/README.md) |
| **Server Root** | `server/` | [server/README.md](file:///server/README.md) |
| **Server Configuration** | `server/config/` | [config/README.md](file:///server/config/README.md) |
| **Backend Controllers** | `server/controllers/` | [controllers/README.md](file:///server/controllers/README.md) |
| **Security Middleware** | `server/middleware/` | [middleware/README.md](file:///server/middleware/README.md) |
| **Database Models** | `server/models/` | [models/README.md](file:///server/models/README.md) |
| **API Routes** | `server/routes/` | [routes/README.md](file:///server/routes/README.md) |
| **Domain Services** | `server/services/` | [services/README.md](file:///server/services/README.md) |
| **AI Integration** | `server/services/ai/` | [services/ai/README.md](file:///server/services/ai/README.md) |
| **Analytics Engine** | `server/services/analytics/` | [services/analytics/README.md](file:///server/services/analytics/README.md) |
| **Document Processing** | `server/services/document/` | [services/document/README.md](file:///server/services/document/README.md) |
| **Matching Engine** | `server/services/matching/` | [services/matching/README.md](file:///server/services/matching/README.md) |
| **Real-Time Notifications** | `server/services/notifications/` | [services/notifications/README.md](file:///server/services/notifications/README.md) |
| **Resume Pipeline** | `server/services/resume/` | [services/resume/README.md](file:///server/services/resume/README.md) |
| **Server Utilities** | `server/utils/` | [utils/README.md](file:///server/utils/README.md) |
| **Binary Uploads** | `server/uploads/` | [uploads/README.md](file:///server/uploads/README.md) |
| **Maintenance Scripts** | `server/scripts/` | [scripts/README.md](file:///server/scripts/README.md) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or newer recommended)
- MongoDB instance (or local storage folder `server/mongo-data`)
- npm or yarn

### 1. Installation
Install dependencies in both client and server packages:
```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 2. Environment Configuration
Configure `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/talentflow
JWT_SECRET=talentflow_super_secret_jwt_key_2024_secure
NODE_ENV=development
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Running the Application
Start the backend and frontend development servers:

```bash
# Terminal 1: Start Server (port 5000)
cd server
npm run dev

# Terminal 2: Start Client (port 5173)
cd client
npm run dev
```

### 4. Accessing the Application
- Open your browser at `http://localhost:5173`.
- The application automatically opens on `/login`.
- Authenticate with your registered Candidate, Recruiter, or Employee account.

### 5. Running Automated Verifications
Verify authentication, database integrity, and role permissions:
```bash
cd server
npm test
```
*(Executes `server/scripts/test_auth_phase5.js` with 10 comprehensive assertion checks).*

### 6. Building for Production
Compile the optimized client bundle:
```bash
cd client
npm run build
```

---

## 🔐 Multi-Role Unified Authentication & Candidate Transition

Talentflow eliminates duplicate accounts and credentials by binding roles to a single `User` record:
- **Unified Identity:** A single email can hold multiple active roles (`roles: ['candidate', 'employee']`).
- **Recruiter Registration:** Creating a Recruiter account automatically provisions and binds the user to an `Organization`.
- **Candidate-to-Employee Transition:** When a candidate accepts an employment offer:
  1. Recruiter reviews the accepted offer in `CandidateDetailPage.jsx`.
  2. Recruiter clicks "Confirm & Activate as Employee".
  3. The existing candidate `User` record is updated with `isEmployee: true`, linking them to the hiring organization.
  4. Candidate profile, resume history, and applications are 100% preserved.
  5. The user can switch to the Employee Portal immediately via the navigation sidebar toggle.
- **Clean Offboarding:** If an employee is offboarded, their employee access is deactivated while their historical candidate account remains intact.

---

## 📄 License
Talentflow Platform © 2026. All rights reserved.
