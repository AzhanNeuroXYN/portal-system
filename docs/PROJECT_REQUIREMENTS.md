# Software Requirements Specification (SRS)
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Document Version:** 1.3.0  
**Status:** Step 4 Completed & Verified  
**Target Architecture:** Multi-tenant MERN with TypeScript (React 18+, Vite, Node.js, Express, MongoDB, Socket.IO)

---

## 1. User Roles & Permission Matrix

| Feature / Action | Student | Teacher | Admin | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Public Registration** | Permitted | Permitted | **Strictly Prohibited** | Implemented (Step 2) |
| **Initial Admin Provisioning** | No | No | **Secure Seed / CLI only** | Implemented (Step 2) |
| **Authentication (Login/Logout)** | Yes | Yes | Yes | Implemented (Step 2) |
| **Session Refresh & Token Rotation**| Yes | Yes | Yes | Implemented (Step 2) |
| **Token Reuse Detection** | Yes (Auto-Revoke) | Yes (Auto-Revoke) | Yes (Auto-Revoke) | Implemented (Step 2) |
| **Tenant Isolation Guard** | Scoped | Scoped | Tenant Admin Scope | Implemented (Step 2) |
| **Academic Hierarchy (Depts/Programs/Terms)**| Read only | Read only | Full CRUD & Policies | Implemented (Step 3) |
| **Faculty Profile & Academic Degrees** | View Public | Manage Own | Review & Verify | Implemented (Step 4) |
| **Research Expertise & Domains** | View | Manage Own | Review | Implemented (Step 4) |
| **Research Publications & Projects** | View Verified | Manage Own | Verify & Reject | Implemented (Step 4) |
| **Supervisor Directory & Intake Settings** | Browse & Search | Manage Capacity | Roster & Verification | Implemented (Step 4) |
| **Submit Proposal (1:1 lock) & AI Matching**| Eligible | Review & Accept | Override & Audit | *Pending Step 5* |
| **Projects & Meeting Scheduler** | Collaborative | Guide & Minutes | Audit | *Pending Step 6* |
| **LMS & Study Materials** | View/Submit | Upload/Grade | Audit | *Pending Step 7* |
| **Examinations & CGPA Engine** | View Grades | Submit Marks | Verify & Publish | *Pending Step 8* |
| **Fee Management & Accounts** | View Challan | No access | Manage & Verify | *Pending Step 9* |

---

## 2. Authentication & Authorization Security Safeguards

1. **Public Admin Protection:**
   Public registration endpoint validates role strictly against `[STUDENT, TEACHER]`. Any request with `role: "ADMIN"` is blocked at the Zod schema level.
2. **In-Memory Access Tokens:**
   Access tokens are stored strictly in-memory inside Zustand state. No JWTs are stored in `localStorage` or `sessionStorage`.
3. **HttpOnly Refresh Tokens with Rotation & Family Invalidation:**
   Refresh tokens are transferred exclusively via `HttpOnly`, `SameSite: 'lax'`, secure cookies with 7-day TTL and automatic family revocation upon reuse detection.
4. **Multi-Tenant Scoping:**
   All queries and authentication checks are partitioned by `universityId`.
5. **Privacy Safeguards for Faculty:**
   Students are strictly barred from viewing private faculty contact details (direct phone number and private office location are stripped at serializer level).
