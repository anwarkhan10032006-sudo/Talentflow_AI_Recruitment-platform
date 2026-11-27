# TALENTFLOW — ARCHITECTURE & SYSTEM DESIGN SPECIFICATION

> **Purpose:** Comprehensive technical blueprint detailing the architectural layers, data flows, security boundaries, and domain engines that power the Talentflow AI Recruitment & Talent Management Platform.

---

## 1. System Overview

Talentflow is architected as a modular, decoupled full-stack platform operating under a **unified stakeholder identity model**. It unifies three distinct product experiences — **Candidate Portal**, **Recruiter Console**, and **Employee Hub** — onto a single Node.js/Express REST API and MongoDB persistence layer, enhanced by Google Gemini AI and real-time Socket.IO communication.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            REACT 18 SINGLE-PAGE APP                         │
│   Candidate Portal (/candidate) │ Recruiter (/recruiter) │ Employee (/employee) │
└───────────────────────┬─────────────────────────────┬───────────────────────┘
                        │ HTTP REST (Axios)           │ WebSockets (Socket.IO)
                        ▼                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       EXPRESS.JS REST API (PORT 5000)                       │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Global Middleware: CORS (Multi-origin), JSON parser, Static /uploads  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────┐  ┌────────────────────────┐  ┌──────────────┐  │
│  │ 12 Route Modules        │  │ 17 REST Controllers    │  │ Sockets Hub  │  │
│  │ /api/auth, /api/jobs... │  │ Validation, Logic,     │  │ App & Team   │  │
│  │                         │  │ Response Formatting    │  │ Rooms        │  │
│  └─────────────────────────┘  └────────────────────────┘  └──────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Domain Services: Gemini AI, 7-Criteria Matching Engine, Notifications │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────┬───────────────────────┘
                        │ Mongoose ODM                │ REST (HTTPS)
                        ▼                             ▼
         ┌────────────────────────────┐         ┌─────────────────────────────┐
         │     MONGODB (PORT 27017)   │         │      GOOGLE GEMINI API      │
         │     18 Schema Collections  │         │    gemini-2.0-flash Model   │
         └────────────────────────────┘         └─────────────────────────────┘
```

---

## 2. Frontend Architecture

### 2.1 Technology Foundations
- **React 18.3.1**: Functional component architecture with hooks (`useState`, `useEffect`, `useRef`, `useCallback`).
- **Vite 5.4.11**: Build bundler with Hot Module Replacement and development proxy forwarding `/api`, `/uploads`, and `/socket.io` to port 5000.
- **React Router v6.28.1**: Declarative route hierarchy protected by `ProtectedRoute.jsx`.
- **Tailwind CSS 3.4.17**: Utility styling adhering to custom brand design tokens.

### 2.2 Provider Stack
The client root (`client/src/App.jsx`) mounts providers in a strict outer-to-inner sequence:
```
ThemeProvider → ToastProvider → AuthProvider → Router → Routes
```
- **`ThemeProvider`**: Manages light/dark color tokens, persisting preference to `localStorage`.
- **`ToastProvider`**: Application-wide alert system preventing duplicate toast notifications.
- **`AuthProvider`**: Manages the current `user` object, active role context, JWT token, login/logout actions, and role switching.

### 2.3 Portal Routing & Layout Shells
Each stakeholder experience is isolated under a dedicated layout wrapper containing role-specific sidebar navigation and topbars:
- `/candidate/*` → `CandidateLayout.jsx` (Overview, Jobs, Applications, Saved, Resume, Profile)
- `/recruiter/*` → `RecruiterLayout.jsx` (Overview, Jobs, Candidates, Dossier, Interviews, Reports, Organization, Settings)
- `/employee/*` → `EmployeeLayout.jsx` (Overview, Development, Learning, Workspace, Profile, Resume)

---

## 3. Backend Architecture

### 3.1 Request-Response Lifecycle
```
HTTP Request
  │
  ▼
cors(corsOptions) ── Validates Origin against CLIENT_URL / CORS_ORIGIN
  │
  ▼
express.json({ limit: '20mb' }) ── Parses incoming JSON payloads
  │
  ▼
Express Router (/api/*) ── Resolves route endpoint
  │
  ▼
protect Middleware ── Verifies JWT Bearer header; loads User from DB
  │
  ▼
authorize / requireRecruiter / requireEmployee ── Enforces role & tenant boundary
  │
  ▼
Controller Method ── Validates input, interacts with models & domain services
  │
  ▼
Mongoose ODM ── Performs MongoDB query or atomic update
  │
  ▼
Socket.IO Event (Optional) ── Emits real-time notification to affected room
  │
  ▼
HTTP Response (JSON) ── Formatted data returned with HTTP status code
```

### 3.2 Modular Route-Controller Structure
The backend implements 17 discrete controllers across 12 mounted route modules in `server/app.js`:
- `/api/auth` → `authController.js`
- `/api/jobs` → `jobController.js`
- `/api/applications` → `applicationController.js`
- `/api/saved-jobs` → `savedJobController.js`
- `/api/resumes` → `resumeController.js`
- `/api/messages` → `messageController.js`
- `/api/candidate` → `candidateOverviewController.js`
- `/api/recruiter` → `recruiterController.js`, `recruiterCandidateController.js`, `recruiterJobController.js`, `recruiterInterviewController.js`, `recruiterReportController.js`, `organizationController.js`
- `/api/employee/overview` → `employeeOverviewController.js`
- `/api/employee/development` → `employeeDevelopmentController.js`
- `/api/employee/learning` → `employeeLearningController.js`
- `/api/employee/workspace` → `employeeWorkspaceController.js`

---

## 4. Authentication & Multi-Role Identity Flow

### 4.1 Single Identity Architecture
Talentflow eliminates duplicate user credentials through an inclusive multi-role schema:
```javascript
User {
  fullName: String,
  email: { type: String, unique: true },
  password: { type: String, select: false },
  roles: ['candidate', 'recruiter', 'employee', 'admin'],
  activeRole: 'candidate',
  candidateProfile: { ... },
  recruiterProfile: { organization: ObjectId, ... },
  employeeProfile: { organization: ObjectId, status: 'Active'|'Onboarding'|'Inactive', ... }
}
```

### 4.2 Candidate-to-Employee Transition Lifecycle
When a candidate accepts an employment offer:
1. Candidate marks offer as `Accepted` on `/candidate/applications`.
2. Recruiter inspects the dossier on `/recruiter/candidates/:applicationId` and clicks **"Confirm & Activate as Employee"**.
3. Controller (`recruiterCandidateController.convertToEmployee`) executes:
   - Appends `'employee'` to `User.roles` on the **existing** candidate document.
   - Initializes `User.employeeProfile` with job title, department, organization link, and `status: 'Active'`.
   - Preserves 100% of candidate profile information, resume history, and prior job applications.
4. User switches active portal instantly via `PUT /api/auth/switch-role` without logging out.

### 4.3 Clean Offboarding
1. Recruiter clicks **"Offboard"** on the candidate dossier.
2. `User.employeeProfile.status` is set to `'Inactive'` and the application stage becomes `Offboarded`.
3. `requireEmployee` middleware rejects further access to `/api/employee/*` with `HTTP 403`.
4. Historical candidate records and resumes remain intact for future recruitment opportunities.

---

## 5. Database Architecture & Model Relationships

Talentflow manages 18 Mongoose models:

```mermaid
erDiagram
    User ||--o{ Application : submits
    User ||--o{ Resume : uploads
    User ||--o{ SavedJob : bookmarks
    User ||--o{ DevelopmentGoal : creates
    User ||--o{ PersonalProject : owns
    User ||--o{ LearningProgress : tracks
    User }|--|| Organization : belongs_to
    Organization ||--o{ Job : publishes
    Organization ||--o{ Team : contains
    Job ||--o{ Application : receives
    Job ||--o{ Interview : schedules
    Application ||--o{ Interview : has
    Application ||--o{ Message : contains
    Team ||--o{ TeamProject : manages
    Team ||--o{ TeamMessage : exchanges
    TeamProject ||--o{ ProjectTask : contains
```

---

## 6. AI Ingestion & 7-Criteria Matching Engine

### 6.1 Dual-Engine Ingestion Pipeline
1. **Document Text Extraction:** `documentExtractor.js` detects magic bytes and routes PDFs through `pdf-parse`, Word documents through `mammoth`, and scanned documents through `tesseract.js` OCR.
2. **AI Classification:**
   - **Primary:** `geminiResumeService.js` transmits normalized text to Google Gemini (`gemini-2.0-flash`), receiving structured JSON with skills, education, GPA, and work experience.
   - **Fallback:** If `GEMINI_API_KEY` is omitted or unavailable, `semanticClassifier.js` performs local regex-based taxonomy classification, ensuring zero-downtime uploads.

### 6.2 Transparent 7-Criteria ATS Matching Algorithm
`matchingEngine.js` calculates candidate suitability against job postings across 7 distinct dimensions:

$$\text{ATS Score} = \sum_{i=1}^{7} (w_i \times s_i)$$

| Dimension | Weight ($w_i$) | Evaluation Method |
|---|:---:|---|
| **Required Technical Skills** | 35% | Exact and alias-mapped matching against candidate verified skills. |
| **Education** | 15% | Degree level alignment, branch compatibility, and CGPA threshold. |
| **Demonstrated Projects** | 15% | Evidence of technical projects matching requisition technologies. |
| **Mandatory Eligibility** | 15% | Compliance with eligible academic branches, max backlogs, and work mode. |
| **Experience Depth** | 10% | Years of relevant professional experience vs. target role seniority. |
| **Certifications** | 5% | Industry-recognized certifications and professional credentials. |
| **Additional Skills** | 5% | Preferred and nice-to-have competencies. |

---

## 7. Real-Time Communication Architecture

### 7.1 Socket.IO Server (`server/sockets/index.js`)
- Bound directly to the Express HTTP server, sharing port 5000.
- **Application Rooms (`applicationId`):** Candidates and recruiters communicate during active hiring processes.
- **Notification Rooms (`userId`):** Real-time push alerts for interview invites and stage updates.
- **Team Workspace Rooms (`team_<teamId>`):** Collaborative group discussion channels.

### 7.2 Team Room Authorization Safeguards
Before admitting a client to `team_<teamId>`, the server queries the `Team` database collection to confirm that `socket.userId` is either the `leader` or in `members`. Unauthorized connections are blocked and receive a `team_error` rejection.
