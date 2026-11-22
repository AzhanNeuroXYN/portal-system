# 📜 Chronological Chat & Development Log (SmartUni)

This document provides a complete high-level chronological record of all development directives and milestones executed throughout the Antigravity conversation sessions.

---

### Step 1: Monorepo Foundation & Setup
- Initialized TypeScript monorepo with `client/` and `server/`.
- Configured ESLint, Prettier, PostCSS, and Tailwind CSS.
- Established shared data types, Mongoose database connection wrappers, and error handling middleware.

### Step 2: Multi-Tenant Architecture & RBAC Security
- Designed core `University` and `User` Mongoose models with compound index `[universityId, email]`.
- Implemented triple-layer authentication:
  - 12-round Bcrypt password hashing.
  - In-memory 15-minute JWT access tokens.
  - 7-day HttpOnly SameSite refresh token rotation with family reuse invalidation.
- Created role guard middleware (`ADMIN`, `TEACHER`, `STUDENT`).
- Added 23 automated tests verifying token lifecycle, RBAC gates, and cross-tenant boundaries.

### Step 3: University Organization & Academic Hierarchy
- Created Mongoose models: `Department`, `Program`, and `Semester`.
- Built administrative CRUD endpoints and management interfaces in React.
- Enforced unique department and program codes per university.
- Verified isolation across universities with 19 automated tests.

### Step 4: Faculty Profile & Supervisor Directory
- Implemented `TeacherProfile`, `Publication`, and `Supervisor` models.
- Added support for research expertise tags, DOI-validated publications, and supervision intake capacity (0–20 students).
- Built Student Supervisor Explorer with search, filters, and intake availability indicators.
- Created Admin verification queues for publications and supervisor status.
- Added 32 automated tests.

### Step 5: AI Supervisor Matching & FYP Proposal Lifecycle
- Created `Proposal` model with status states: `PENDING`, `UNDER_REVIEW`, `ACCEPTED`, `REJECTED`.
- Implemented **Single Active Proposal Lock (1:1 Active Lock)** to prevent proposal spam.
- Integrated heuristic AI compatibility scoring engine comparing student keywords to supervisor expertise.
- Built proposal authoring wizard, student proposal status view, and faculty review inbox.
- Added 33 automated tests.

### Step 6: Project Workspace & Milestones
- Created `ProjectWorkspace`, `Milestone`, and `Meeting` models.
- Enabled milestone task tracking, deliverable URL submissions, supervisor grading, and structured meeting scheduling.
- Built separate Student Workspace and Teacher Supervision consoles.
- Added 26 automated tests.

### Step 7: Academic LMS & Course Offerings
- Implemented `Course`, `CourseOffering`, and `Enrollment` models.
- Built syllabus management, lecture material uploads (slides, videos, notes), and student self-enrollment.
- Added 30 automated tests verifying prerequisites, credit caps, and teacher assignments.

### Step 8: Examinations, Grading & Student Transcript
- Created `Exam` and `GradeEntry` models with weighted assessments (Quizzes, Midterms, Assignments, Finals).
- Built automated GPA (0.00–4.00) and cumulative CGPA calculation engine.
- Implemented official digital student transcript view and teacher gradebook manager.
- Added 31 automated tests.

### Step 9: Fee Management & Challan Generation
- Created `FeeStructure` and `FeeVoucher` models.
- Supported semester tuition, lab fees, late penalties, and unique printable challan barcodes.
- Built Student Fee Ledger, payment submission modal, and Admin financial accounts dashboard.
- Added 28 automated tests.

### Step 10: To-Do Calendar & Deadlines
- Created `CalendarEvent` model supporting `TODO`, `DEADLINE`, `MEETING`, and `EXAM`.
- Built unified calendar view that aggregates personal tasks and automatically synchronizes course exam dates and supervisor meetings.
- Added 26 automated tests.

### Step 11: AI University Help Desk & Support Tickets
- Created `FAQ` and `SupportTicket` models with keyword index.
- Built intelligent FAQ chatbot that resolves student inquiries instantaneously.
- Provided fallback support ticket routing (`LOW`, `MEDIUM`, `HIGH`) to administrative triage queue.
- Added 27 automated tests.

### Step 12: Admin Analytics, KPIs & Audit Logs
- Created `AuditLog` model with automated activity hooks.
- Built real-time KPI metrics dashboard calculating enrollment counts, fee collection rates, and ticket turnaround.
- Added 27 automated tests verifying tamper-proof audit trails and RBAC protection.

### Step 13: Alumni Portal & Job Board
- Created `AlumniProfile` and `JobPosting` models.
- Built graduating student alumni directory with public/private privacy filters and cohort search.
- Implemented job and internship board where verified faculty, alumni, and administrators post opportunities.
- Added 24 automated tests.

### Step 14: System Diagnostics, Bug Fixes & Dark Mode Polish
- Fixed theme toggling by implementing persistent Zustand `useThemeStore` and zero-FOUC script.
- Audited and verified all shadcn/ui components in both light and dark modes.

### Critical Fix: Admin Approval Workflow for Self-Registrations
- Added `isApproved: { type: Boolean, default: false }` to the User model.
- Self-registered accounts are locked until approved by an administrator (`403 Forbidden`).
- Built Admin User Approvals management console (`/admin/users`).

### Critical Fix: Strict Role-Based Sidebar Visibility
- Completely refactored `Sidebar.tsx` to eliminate all disabled/greyed-out visual states (`isPlanned`).
- Navigation links now render strictly based on authenticated role (`ADMIN`, `TEACHER`, `STUDENT`, `GUEST`).
- Zero cross-role links or icons leak to unauthorized users.
- Verified with clean production build (`1733 modules transformed`) and 326 / 326 tests passing.
