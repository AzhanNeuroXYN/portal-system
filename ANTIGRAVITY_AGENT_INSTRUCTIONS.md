# 🧠 SmartUni — Antigravity Agent Master Instructions & Context Guide

> **NOTICE FOR ANY ANTIGRAVITY AGENT / AI DEVELOPER:**  
> This file is the primary context and handover document for this repository. If you are an AI assistant opening this project in a new chat or on another laptop, **read this file first**. It documents the exact architecture, what has been completed across all 14 steps, how the database and security guards work, and how to verify stability.

---

## 1. Executive Summary & Project Status

- **Project Name:** SmartUni — AI-Powered Enterprise Multi-Tenant University Management & LMS Portal (Riphah International University)
- **Architecture:** Monorepo (`client/` and `server/`)
- **Current Completion Status:** **Steps 1 through 16.3 are 100% complete and fully verified.**
- **Test Suite Pass Rate:** **326 / 326 Automated Tests Passing (100% across all 12 test suites)**
- **TypeScript Status:** **0 compilation errors** on both client (`tsc -b && vite build`) and server (`tsc`).

---

## 2. Technology Stack & Key Libraries

### Backend (`server/`)
- **Runtime:** Node.js 20+ with TypeScript (`tsx`, `tsc`)
- **Framework:** Express.js 4.x
- **Database:** MongoDB with Mongoose 8.x ODM
- **Authentication:** Dual-token JWT architecture:
  - Short-lived Access Token (15 mins) kept in-memory
  - Cryptographically secure Refresh Token (7 days) in HttpOnly, SameSite cookie with token rotation & family reuse detection
  - Bcrypt (12 salt rounds)
- **Validation:** Zod schemas for all request payloads & query parameters
- **Security:** Helmet, CORS with credential support, Express Rate Limit, Multi-Tenant scoping middleware
- **Test Runner:** Custom high-speed test runner with Vitest-compatible mock/unit test suites (`npm run test:all`)

### Frontend (`client/`)
- **Runtime & Bundler:** Vite 5 + React 18 with TypeScript
- **Styling:** Tailwind CSS, PostCSS, Lucide React icons, Radix UI & shadcn/ui primitives
- **Theme Engine (Step 14):**
  - Full Dark Mode with Zustand store (`useThemeStore`), persisted in `localStorage` (`smartuni-theme`)
  - Zero-FOUC script in `index.html`
  - High-contrast accessible color scheme across both themes
- **State Management:**
  - `useAuthStore` (Zustand): In-memory user identity, access token, and role state
  - `useAppStore` (Zustand): Sidebar toggle and UI layout state
  - TanStack Query v5: Data fetching, caching, and server state mutations
- **Navigation & Role Guards:**
  - React Router v6 with `ProtectedRoute`
  - **Strict Role-Based Sidebar Visibility:** Unauthorized users/roles never see disabled or greyed-out links. Students only see student modules; teachers only see faculty modules; admins only see administrative consoles.

---

## 3. The 14 Completed Engineering Steps

| Step | Module Name | Key Features Implemented | Test Suite |
|---|---|---|---|
| **Step 1** | Monorepo Setup & Architecture | Directory structure, shared types, linting, tsconfig, environment configs | Base setup |
| **Step 2** | Multi-Tenant Auth & RBAC | Triple-layer auth, JWT rotation, bcrypt, `isApproved` admin approval gate, role guard (`ADMIN`, `TEACHER`, `STUDENT`) | `auth.test.ts` (23 tests) |
| **Step 3** | University Hierarchy | University profile, Departments, Degree Programs, Academic Semesters | `organization.test.ts` (19 tests) |
| **Step 4** | Faculty Profile & Supervisor Directory | Academic profiles, research expertise, publications, supervisor intake quotas, student directory | `teacher.test.ts` (32 tests) |
| **Step 5** | AI Supervisor Matching & FYP Proposals | AI suitability scoring, 1:1 active proposal lock, proposal review lifecycle (SUBMITTED, UNDER_REVIEW, ACCEPTED, REJECTED) | `proposal.test.ts` (33 tests) |
| **Step 6** | Project Workspaces & Milestones | Deliverable submissions, review feedbacks, supervisor meetings, task progress tracking | `workspace.test.ts` (26 tests) |
| **Step 7** | Academic LMS & Course Offerings | Course catalog, semester offerings, teacher assignments, student enrollment, lecture materials | `lms.test.ts` (30 tests) |
| **Step 8** | Examinations, Grading & Transcripts | Exam schedule, weighted gradebook, student transcript, GPA/CGPA calculation | `grading.test.ts` (31 tests) |
| **Step 9** | Fee Management & Vouchers | Fee structures, student fee ledger, challan generation, voucher status (PENDING, PAID, OVERDUE) | `fees.test.ts` (28 tests) |
| **Step 10** | To-Do Calendar & Deadlines | Unified calendar, personal to-dos, automatic synchronization of exam dates and supervisor meetings | `calendar.test.ts` (26 tests) |
| **Step 11** | AI Help Desk & Support Tickets | Keyword & category-based FAQ chatbot engine, support ticket submission, admin ticket triage | `helpdesk.test.ts` (27 tests) |
| **Step 12** | Admin Analytics & Audit Logs | Real-time KPI aggregation (finances, enrollments, tickets), tamper-evident audit logs | `analytics.test.ts` (27 tests) |
| **Step 13** | Alumni Portal & Job Board | Graduated cohort profiles, public/private privacy controls, teacher & alumni job postings | `alumni.test.ts` (24 tests) |
| **Step 14** | System Diagnostics & Dark Mode Polish | End-to-end bug fixes, dark mode toggle, strict role-based sidebar visibility | Full build & test passes |
| **Step 15** | University Theme, Branding & Smooth Animations | Official Riphah International University Navy & Gold branding, Islamic arch crest logo, hero banner with tagline, 6-photo campus gallery, watermark overlay, smooth keyframe animations | 0 errors & 326 tests pass |
| **Step 16** | Dynamic CGPA Tracker & Printable Academic Transcript | Backend GPA/CGPA engine, 4-semester realistic seed curriculum, Target CGPA & What-If simulator, printable official academic transcript | 0 errors & 326 tests pass |
| **Step 16.2** | Save Semester Persistence & Multi-Semester CGPA | `StudentSemesterRecord` model, `POST/DELETE /grades/semesters`, interactive "Save Semester Result" UI, multi-semester accumulation | 0 errors & 330 tests pass |

---

## 4. Crucial Business Rules & Architecture Guardrails

Whenever you extend or modify this codebase, **you must uphold these rules**:

1. **Multi-Tenant Isolation (`universityId`):**
   - Every single database model (except global super-entities if any) MUST contain a `universityId` reference.
   - All queries and mutations MUST scope by `req.user.universityId`. Cross-tenant data leakage is strictly blocked and verified in automated tests.

2. **Admin Approval Gate on Self-Registration:**
   - When users register via `/api/v1/auth/register`, their account is created with `isApproved: false` (unless seeded as Admin).
   - Login attempts for unapproved accounts return `403 Forbidden` (`Your account is pending administrator approval`).
   - Only an Admin can approve users via `PUT /api/v1/users/:id/approve`.

3. **Strict Role-Based Sidebar Visibility (`Sidebar.tsx`):**
   - Unauthorized navigation items MUST NOT be rendered.
   - Do NOT use disabled or greyed-out visual states (`isPlanned: true`). If a module is Admin-only, Students and Teachers must not see the icon or link at all.

4. **Single Active FYP Proposal Lock (Step 5):**
   - A student can only have ONE pending proposal at any time. Submitting another while one is pending will be rejected.

5. **Token Security:**
   - Do NOT store JWT access tokens in `localStorage`. They are stored in Zustand memory.
   - Refresh tokens are transmitted only via HttpOnly SameSite cookies.

---

## 5. Standard Verification Commands

To verify that the system remains healthy after making any code changes:

### Run Complete Backend Test Suite (All 12 Modules):
```powershell
cd server
npm run test:all
```
*(Expected output: 326 / 326 tests passing, 0 failures).*

### Test Frontend Build & Typecheck:
```powershell
cd client
npm run build
```
*(Expected output: `tsc -b && vite build` completes with 0 errors).*

### Run Development Servers:
- **Backend:**
  ```powershell
  cd server
  npm run dev
  ```
- **Frontend:**
  ```powershell
  cd client
  npm run dev
  ```

---

## 6. Default Seed Credentials (for Testing & Demo)

- **Admin Account:**
  - Email: `admin@smartuni.edu`
  - Password: `Password123!`
  - Role: `ADMIN` (Pre-approved: `isApproved: true`)
- **Teacher Account:**
  - Role: `TEACHER`
- **Student Account:**
  - Role: `STUDENT`
