# System Architecture Document
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Document Version:** 1.3.0  
**Status:** Step 4 Completed & Verified  
**Architecture Pattern:** Clean Layered Modular Architecture (Multi-Tenant MERN with TypeScript)

---

## 1. Authentication & RBAC Architecture (Step 2)

The authentication system employs a triple-layer security model designed for enterprise scalability, tenant isolation, and defense in depth.

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Teacher / Admin
    participant Client as React SPA (Client)
    participant Gateway as Security & Auth Middleware
    participant Controller as AuthController
    participant Service as AuthService
    participant DB as MongoDB (User & RefreshToken)

    %% Registration Flow
    Note over User,DB: Registration Flow (Student / Teacher only; Admin strictly forbidden)
    User->>Client: Enters details & role (Student/Teacher)
    Client->>Gateway: POST /api/v1/auth/register
    Gateway->>Gateway: Zod Schema Validation (Rejects role = ADMIN)
    Gateway->>Controller: Invokes register handler
    Controller->>Service: AuthService.register(payload)
    Service->>DB: Check duplicate email in university
    Service->>Service: Hash password (bcrypt salt rounds: 12)
    Service->>DB: Create User & RefreshToken record
    Service-->>Controller: Return User, AccessToken, RefreshToken
    Controller-->>Client: Set HttpOnly SameSite cookie + return in-memory AccessToken

    %% Login Flow
    Note over User,DB: Login & Token Rotation Flow
    User->>Client: Enters Email & Password
    Client->>Gateway: POST /api/v1/auth/login
    Gateway->>Controller: Invokes login handler
    Controller->>Service: AuthService.login(credentials)
    Service->>DB: Find User by email
    Service->>Service: Verify bcrypt hash & account status
    Service->>DB: Create new RefreshToken family
    Controller-->>Client: Set HttpOnly Cookie + return 15-min AccessToken
```

---

## 2. Academic Hierarchy & Multi-Tenant Organization (Step 3)

The academic organizational structure mirrors university governance models while enforcing strict multi-tenant boundaries.

```mermaid
flowchart TD
    subgraph MultiTenantIsolation["Multi-Tenant Boundary (Enforced by req.user.universityId)"]
        U["University Tenant (University)"] --> D1["Department (e.g. CS)"]
        U --> D2["Department (e.g. EE)"]
        
        D1 --> P1["Program (BSCS)"]
        D1 --> P2["Program (MSSE)"]
        D2 --> P3["Program (BSEE)"]

        U --> S1["Academic Semester (Spring 2026 - ACTIVE)"]
        U --> S2["Academic Semester (Fall 2025 - COMPLETED)"]
        U --> S3["Academic Semester (Summer 2026 - UPCOMING)"]
    end
```

---

## 3. Faculty Expertise, Research & Supervisor Architecture (Step 4)

Faculty members manage scholarly credentials, research output, and supervision capabilities under administrative oversight with privacy safeguards.

```mermaid
flowchart LR
    subgraph FacultyDomain["Faculty Identity & Research Engine"]
        TP["TeacherProfile (Designation, Qualifications, Bio)"]
        RE["ResearchExpertise (Category, Proficiency, Keywords)"]
        RPub["ResearchPublication (DOI, Type, Citations)"]
        RProj["ResearchProject (Role, Sponsor, Ongoing Status)"]
        SP["SupervisorProfile (Intake, Capacity, Degree Levels)"]

        TP --- RE
        TP --- RPub
        TP --- RProj
        TP --- SP
    end

    subgraph VerificationWorkflow["Administrative Verification Pipeline"]
        TP -- "Submit Credentials" --> AdminVerif["Admin Verification Hub"]
        RPub -- "Submit DOI / Citations" --> AdminVerif
        AdminVerif -- "Approve / Reject" --> VerifiedBadge["Verified Status & Directory Exposure"]
    end

    subgraph StudentPortal["Student Exploration & Privacy Shield"]
        VerifiedBadge --> Directory["Supervisor Directory Explorer"]
        Directory --> StudentView["Student Perspective (Private contact number & office location stripped)"]
    end
```

---

## 4. Directory Layout & Module Structure

```
university-portal/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminOverviewPage.tsx               # Admin stats & governance dashboard
│   │   │   │   ├── UniversityProfilePage.tsx           # University institutional metadata
│   │   │   │   ├── DepartmentManagementPage.tsx        # Department CRUD & active toggles
│   │   │   │   ├── ProgramManagementPage.tsx           # Degree Program CRUD & credit limits
│   │   │   │   ├── SemesterManagementPage.tsx          # Academic Semester CRUD & single active policy
│   │   │   │   ├── TeacherDirectoryAdminPage.tsx       # Faculty credential review & verification
│   │   │   │   ├── PublicationVerificationAdminPage.tsx# Scholarly paper citation verification
│   │   │   │   └── SupervisorDirectoryAdminPage.tsx    # Supervisor capacity & visibility administration
│   │   │   ├── teacher/
│   │   │   │   ├── TeacherOverviewPage.tsx             # Faculty portfolio & stats overview
│   │   │   │   ├── TeacherProfilePage.tsx              # Bio, degrees, & contact management
│   │   │   │   ├── TeacherExpertisePage.tsx            # Research domains & proficiency levels
│   │   │   │   ├── TeacherPublicationsPage.tsx         # Papers, DOI validation, review submission
│   │   │   │   ├── TeacherProjectsPage.tsx             # Grants, sponsors, ongoing/completed tabs
│   │   │   │   └── SupervisorSettingsPage.tsx          # Intake toggle, max capacity, degree levels
│   │   │   ├── student/
│   │   │   │   ├── StudentOverviewPage.tsx             # Student dashboard with directory action
│   │   │   │   └── SupervisorDirectoryPage.tsx         # Public supervisor explorer & details drawer
│   │   ├── services/
│   │   │   ├── apiClient.ts
│   │   │   ├── authService.ts
│   │   │   ├── organizationService.ts
│   │   │   └── facultyService.ts                       # Step 4 faculty API client methods
│   │   └── types/
│   │       ├── auth.ts
│   │       ├── organization.ts
│   │       └── faculty.ts                              # Step 4 faculty & research types
├── server/
│   ├── src/
│   │   ├── models/
│   │   │   ├── University.ts
│   │   │   ├── User.ts
│   │   │   ├── RefreshToken.ts
│   │   │   ├── Department.ts
│   │   │   ├── Program.ts
│   │   │   ├── AcademicSemester.ts
│   │   │   ├── TeacherProfile.ts                       # Step 4 faculty profile schema
│   │   │   ├── ResearchExpertise.ts                    # Step 4 research domains schema
│   │   │   ├── ResearchPublication.ts                  # Step 4 publications schema
│   │   │   ├── ResearchProject.ts                      # Step 4 research grants schema
│   │   │   └── SupervisorProfile.ts                    # Step 4 supervisor intake schema
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── university/
│   │   │   ├── departments/
│   │   │   ├── programs/
│   │   │   ├── academicSemesters/
│   │   │   ├── teacherProfiles/                        # Step 4 controller, service, route, validator
│   │   │   ├── researchExpertise/                      # Step 4 controller, service, route, validator
│   │   │   ├── researchPublications/                   # Step 4 controller, service, route, validator
│   │   │   ├── researchProjects/                       # Step 4 controller, service, route, validator
│   │   │   └── supervisorDirectory/                    # Step 4 controller, service, route, validator
│   │   ├── tests/
│   │   │   ├── auth.test.ts                            # 18 Step 2 automated security tests
│   │   │   ├── organization.test.ts                    # 24 Step 3 automated hierarchy tests
│   │   │   └── teacher.test.ts                         # 32 Step 4 automated faculty & supervisor tests
│   │   └── server.ts
```
