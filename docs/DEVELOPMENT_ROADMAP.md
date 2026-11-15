# Development Roadmap & Stage Breakdown
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Strategy:** Incremental, Stage-by-Stage, Fully Tested Modules  
**Approval Gate:** Each stage requires explicit user sign-off before proceeding to the next.

---

## Stage-by-Stage Execution Plan

```mermaid
flowchart TD
    Stage0["Stage 0: System Architecture & Specifications (CURRENT)"] --> Stage1["Stage 1: Foundation, Backend/Frontend Scaffolding & DB Config"]
    Stage1 --> Stage2["Stage 2: Multi-Tenant Auth, JWT & Role-Based Access Control"]
    Stage2 --> Stage3["Stage 3: University Organization & Academic Hierarchy"]
    Stage3 --> Stage4["Stage 4: Teacher Expertise, Workload & Student Explorer"]
    Stage4 --> Stage5["Stage 5: CORE: AI Supervisor Matching & Proposal Workflow"]
    Stage5 --> Stage6["Stage 6: Project Space, Milestones & Meeting Scheduler"]
    Stage6 --> Stage7["Stage 7: LMS - Materials, Notes & Assignment Portal"]
    Stage7 --> Stage8["Stage 8: Examination, Grading & Automated CGPA Engine"]
    Stage8 --> Stage9["Stage 9: Fee Structures, Challans & Account Book"]
    Stage9 --> Stage10["Stage 10: Real-Time Socket.IO, Alerts & Discussion Forum"]
    Stage10 --> Stage11["Stage 11: AI University Chatbot & Helpdesk"]
    Stage11 --> Stage12["Stage 12: End-to-End Testing, Security Hardening & Polish"]
```

---

### Stage 0: System Architecture & Planning (Status: In Review / Turn 1)
- [x] Complete Software Requirements Specification (`PROJECT_REQUIREMENTS.md`).
- [x] Complete System Architecture & Directory Structure (`SYSTEM_ARCHITECTURE.md`).
- [x] Database Schema Design with Indexes & Tenant Isolation (`DATABASE_SCHEMA.md`).
- [x] REST API Specification & Response Envelope Standards (`API_DOCUMENTATION.md`).
- [x] Development Roadmap & Progress Tracker Setup (`DEVELOPMENT_ROADMAP.md`, `PROGRESS_TRACKER.md`).
- [x] Technical Risks, Security Safeguards & Mitigation Plan.

---

### Stage 1: Core Foundation & Scaffold Setup
- **Backend:** Node.js, Express, TypeScript setup, tsconfig, environment configs (`.env`), MongoDB connection via Mongoose, centralized error handling middleware, winston/pino logger, and standardized API response envelope.
- **Frontend:** Vite + React + TypeScript setup, Tailwind CSS configuration, shadcn/ui base setup, React Router v6 boilerplate, TanStack Query client, and Zustand store foundation.
- **Seeder Framework:** Configurable seed script generating realistic university, department, student, and teacher test records without hardcoded UI strings.
- **Deliverables:** Working backend health-check (`/api/v1/health`), clean frontend shell with theme setup, and verified MongoDB connection.

---

### Stage 2: Multi-Tenant Authentication & RBAC Engine
- **Backend:**
  - `User`, `StudentProfile`, `TeacherProfile` schemas.
  - Registration, Login, Refresh Token rotation (`/api/v1/auth/refresh`), Logout.
  - Password hashing with bcrypt, JWT signature verification.
  - Middlewares: `authenticateToken`, `requireRoles([UserRole.ADMIN, ...])`, `enforceTenantIsolation`.
- **Frontend:**
  - Login page, Register page, Password reset request page.
  - Auth store with Zustand & automatic token refresh interceptor in Axios.
  - Protected route wrapper guarding Student, Teacher, and Admin routes.
- **Verification:** Unit tests for password hashing & JWT generation; API tests for role protection.

---

### Stage 3: University Organization & Academic Hierarchy
- **Backend:**
  - Schemas & CRUD for `University`, `Department`, `Program`, `AcademicSession`.
  - Enforced tenant boundaries on all routes.
- **Frontend:**
  - Admin dashboard panels for managing departments, degree programs, and academic terms.
  - Department and program selectors dynamically loaded in student/teacher registration.
- **Verification:** Multi-tenant isolation test (ensuring University A cannot read University B's departments).

---

### Stage 4: Faculty Directory, Expertise & Capacity Management
- **Backend:**
  - Teacher profile APIs: update research interests, technical domain tags, max supervision capacity.
  - Faculty directory API with filtering by department, research domain, and live capacity availability.
- **Frontend:**
  - Teacher profile configuration tab in Teacher Portal.
  - Interactive "Browse Supervisors" directory in Student Portal with search, domain tags, and live capacity indicators.
- **Verification:** Teachers reaching maximum capacity correctly reflect `isAcceptingProposals: false`.

---

### Stage 5: CORE MODULE: AI-Powered Supervisor Selection & Proposal Engine
- **Backend:**
  - `Proposal` schema with comprehensive states (`DRAFT`, `SUBMITTED_PENDING_REVIEW`, `APPROVED`, `REJECTED`, etc.).
  - AI Service Adapter (`IAiService` with Gemini / OpenAI / Mock implementation).
  - Proposal submission endpoint: analyzes text via AI, generates semantic compatibility score and domain categorization.
  - **Strict Business Logic Guard:** Single active pending proposal rule per student. Rejects new submission attempts if a pending proposal exists.
  - Teacher review endpoints: Accept or Reject with mandatory decision reason. On Accept: locks supervisor, increments workload, updates student profile.
  - Admin override endpoints: Manual assignment or administrative rejection with mandatory audit reason.
  - Audit logging middleware capturing all proposal state transitions.
- **Frontend:**
  - Multi-step Proposal Creation Wizard (Title, Abstract, Objectives, Methodology, Keywords, Document upload).
  - AI Compatibility analysis modal displaying compatibility match %, domain alignment, and AI reasoning.
  - Teacher Proposal Inbox with AI analysis breakdown and Accept/Reject modal.
  - Admin Proposal Monitor with override controls.
  - Student Proposal Status tracker with real-time feedback.
- **Verification:** Unit tests for single-active-proposal enforcement; AI adapter unit tests; integration tests for capacity increment and state transitions.

---

### Stage 6: Project Space, Milestones & Meeting Scheduler
- **Backend:**
  - Automatic `Project` creation upon proposal approval.
  - `Milestone` CRUD with submission upload and grading endpoints.
  - `Meeting` scheduling APIs with date/time, Google Meet / room link, and minutes-of-meeting sign-off.
- **Frontend:**
  - Project workspace dashboard for student and supervisor.
  - Milestone timeline with submission forms and supervisor feedback badges.
  - Interactive calendar & meeting booking modal.
- **Verification:** Full milestone lifecycle test (Submission -> Review -> Marks allocation).

---

### Stage 7: Academic LMS (Materials, Courses & Assignments)
- **Backend:**
  - Course enrollment management per semester.
  - Study materials repository APIs with multi-format tagging (PDF, slide, link).
  - Assignment creation, deadline enforcement, student upload, and grading.
- **Frontend:**
  - Student & Teacher Course views.
  - Weekly lecture notes & slides repository viewer.
  - Assignment submission portal with countdown timer and grading view.
- **Verification:** Late submission detection tests and file upload validation.

---

### Stage 8: Examinations, Results & CGPA Engine
- **Backend:**
  - Gradebook entry endpoints for faculty with weighting formulas.
  - Automated GPA calculation per semester (4.0 scale).
  - Cumulative GPA (CGPA) engine taking credit hours into account.
  - Transcript generation endpoint.
- **Frontend:**
  - Teacher marks entry sheet with dynamic totals.
  - Student Semester Results tab with visual GPA progression chart (Recharts) and CGPA summary card.
  - Official-style printable transcript view.
- **Verification:** Math precision tests on credit-weighted GPA/CGPA calculations.

---

### Stage 9: Fee Management, Challans & Student Account Book
- **Backend:**
  - Fee structure definition per degree program.
  - Semester fee challan generator with automatic due date and late fee calculation.
  - Payment proof upload & admin verification workflow.
- **Frontend:**
  - Admin fee structure configuration and bulk challan issuance.
  - Student fee book with downloadable printable challan and payment status badge.
- **Verification:** Challan generation and payment status transition tests.

---

### Stage 10: Real-Time Communication & Discussion Forum
- **Backend:**
  - Socket.IO server initialization with authenticated handshake.
  - Real-time notification dispatch on proposal, meeting, assignment, and grade events.
  - Discussion forum threads & replies per course/department.
- **Frontend:**
  - Global notification bell dropdown with real-time badge updates.
  - Interactive course discussion boards.
- **Verification:** WebSocket connection and event delivery tests.

---

### Stage 11: AI University Chatbot & Helpdesk
- **Backend:**
  - AI Chatbot endpoint powered by university policy context.
  - Complaint & ticketing module with status tracking (`OPEN`, `INVESTIGATING`, `RESOLVED`).
- **Frontend:**
  - Floating AI assistant widget available in all student/teacher dashboards.
  - Help center & complaint submission form.
- **Verification:** Chatbot context injection tests and ticket lifecycle tests.

---

### Stage 12: Comprehensive Testing, Security Hardening & Polish
- **Security Audit:** Rate limiting, CORS, CSRF, XSS sanitization, SQL/NoSQL injection prevention, file upload mime checks.
- **Automated Tests:** Supertest API integration suites, Vitest unit suites, Playwright E2E happy paths.
- **UI/UX Polish:** Mobile responsiveness audit, dark/light theme consistency, loading skeletons, error boundaries.
