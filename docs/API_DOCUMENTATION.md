# REST API Specification & Architecture Conventions
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Document Version:** 1.5.0  
**Base URL:** `/api/v1`  
**Standard:** RESTful JSON with Standardized Envelope

---

## 1. Response Envelope Standards

All endpoints return a uniform JSON envelope:

### Success Response (`HTTP 200 / 201`)
```json
{
  "success": true,
  "message": "Resource fetched successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

### Error Response (`HTTP 400 / 401 / 403 / 404 / 409 / 422 / 500`)
```json
{
  "success": false,
  "message": "Validation failed on proposal submission",
  "errors": [
    {
      "field": "doi",
      "message": "Invalid DOI format (must begin with 10.xxxx/)"
    }
  ],
  "errorCode": "INVALID_INPUT_DATA"
}
```

---

## 2. Authentication & Authorization APIs (Step 2)

* `POST /api/v1/auth/register` — Public registration for `STUDENT` and `TEACHER` roles (`ADMIN` prohibited).
* `POST /api/v1/auth/login` — Sets rotated HttpOnly `refreshToken` cookie, returns JWT `accessToken`.
* `POST /api/v1/auth/refresh` — Generates new short-lived access token with token family reuse detection.
* `POST /api/v1/auth/logout` — Revokes refresh token chain and clears session cookie.
* `GET /api/v1/auth/me` — Returns current authenticated user profile.

---

## 3. University Organization & Hierarchy APIs (Step 3)

* `GET /api/v1/university/me` — Institution profile & live structural counts (departments, programs, semesters).
* `PATCH /api/v1/university/me` — Admin institutional profile updates.
* `GET /api/v1/departments` — List departments with search, active filter, pagination.
* `POST /api/v1/departments` — Create department (Admin only, unique code per university).
* `PATCH /api/v1/departments/:id` — Update department details.
* `PATCH /api/v1/departments/:id/status` — Toggle active/inactive status.
* `DELETE /api/v1/departments/:id` — Delete department (blocked if degree programs are associated).
* `GET /api/v1/programs` — List degree programs with department & degree level filters.
* `POST /api/v1/programs` — Create degree program (validates parent department in same university).
* `GET /api/v1/academic-semesters` — List semesters with Single Active Semester status.
* `POST /api/v1/academic-semesters` — Create semester (enforces single active semester policy).

---

## 4. Teacher Expertise, Research & Supervisor Directory APIs (Step 4)

### 4.1 Teacher Profiles (`/api/v1/teacher-profiles`)

#### `GET /api/v1/teacher-profiles/me`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Retrieves caller's profile, academic qualifications, supervisor settings, and aggregate counts (expertise, publications, projects).

#### `POST /api/v1/teacher-profiles/me`
* **Access:** Authenticated (`TEACHER` only)
* **Request Body:**
```json
{
  "departmentId": "652f10b74d6c1b35b44e1111",
  "designation": "Associate Professor",
  "employeeId": "FAC-CS-042",
  "contactEmail": "ayesha.malik@nust.edu.pk",
  "contactNumber": "+92-51-9085-2144",
  "yearsOfExperience": 11,
  "employmentType": "FULL_TIME",
  "officeLocation": "Block B, Room 314",
  "officeHours": "Mon & Wed 2:00 PM - 4:00 PM",
  "professionalSummary": "AI & Computer Vision specialist.",
  "academicQualifications": [
    {
      "degreeTitle": "PhD in Computer Science",
      "institution": "University of Oxford",
      "fieldOfStudy": "Machine Learning",
      "graduationYear": 2015,
      "country": "United Kingdom"
    }
  ]
}
```
* **Rules:** `employeeId` must be unique within caller's university.

#### `PATCH /api/v1/teacher-profiles/me`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Updates profile narrative, qualifications, contact info, and website links. Protected fields (`verificationStatus`, `employeeId`) cannot be altered by teacher.

#### `GET /api/v1/teacher-profiles/:id`
* **Access:** Authenticated
* **Description:** Returns full profile by profile ID or User ID. **Privacy Guard:** `contactNumber` and `officeLocation` are stripped when accessed by `STUDENT`.

#### `GET /api/v1/teacher-profiles`
* **Access:** Authenticated
* **Query Parameters:** `departmentId`, `verificationStatus`, `search`, `page`, `limit`

#### `PATCH /api/v1/teacher-profiles/:id/verify`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** `{ "verificationStatus": "VERIFIED" | "REJECTED", "verificationNotes": "..." }`

---

### 4.2 Research Expertise (`/api/v1/research-expertise`)

#### `GET /api/v1/research-expertise/me`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Returns caller's research expertise and specializations.

#### `POST /api/v1/research-expertise`
* **Access:** Authenticated (`TEACHER` only)
* **Request Body:**
```json
{
  "expertiseName": "Artificial Intelligence",
  "category": "Computer Science",
  "proficiencyLevel": "EXPERT",
  "researchKeywords": ["deep learning", "computer vision", "transformers"],
  "description": "Neural architecture search and attention mechanisms."
}
```
* **Rules:** Prevents duplicate expertise name for the same faculty member.

#### `PATCH /api/v1/research-expertise/:id`
* **Access:** Authenticated (`TEACHER` owner only)

#### `DELETE /api/v1/research-expertise/:id`
* **Access:** Authenticated (`TEACHER` owner only)

#### `GET /api/v1/research-expertise`
* **Access:** Authenticated
* **Query Parameters:** `category`, `search`

---

### 4.3 Research Publications (`/api/v1/research-publications`)

#### `GET /api/v1/research-publications/me`
* **Access:** Authenticated (`TEACHER` only)

#### `POST /api/v1/research-publications`
* **Access:** Authenticated (`TEACHER` only)
* **Request Body:**
```json
{
  "title": "Deep Residual Networks for Automated Tumor Segmentation",
  "publicationType": "JOURNAL_ARTICLE",
  "journalOrConference": "IEEE Transactions on Medical Imaging",
  "publisher": "IEEE",
  "publicationYear": 2024,
  "doi": "10.1109/TMI.2024.3129845",
  "publicationUrl": "https://ieeexplore.ieee.org/document/9845214",
  "authors": ["Dr. Ayesha Malik", "Hamza Tariq"],
  "abstract": "We present a 3D U-Net variant..."
}
```
* **Validation:** Validates DOI format (`10.xxxx/`), valid URLs, and positive publication year. Status initialized to `PENDING`.

#### `PATCH /api/v1/research-publications/:id`
* **Access:** Authenticated (`TEACHER` owner only)
* **Rules:** Updating a publication resets status to `PENDING` for re-verification.

#### `PATCH /api/v1/research-publications/:id/submit`
* **Access:** Authenticated (`TEACHER` owner only)
* **Description:** Submits or resubmits paper for administrator verification review.

#### `PATCH /api/v1/research-publications/:id/verify`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** `{ "verificationStatus": "VERIFIED" | "REJECTED", "verificationNotes": "..." }`

#### `DELETE /api/v1/research-publications/:id`
* **Access:** Authenticated (`TEACHER` owner or `ADMIN`)

#### `GET /api/v1/research-publications`
* **Access:** Authenticated
* **Rules:** Students only receive `VERIFIED` publications.

---

### 4.4 Research Projects (`/api/v1/research-projects`)

#### `GET /api/v1/research-projects/me`
* **Access:** Authenticated (`TEACHER` only)

#### `POST /api/v1/research-projects`
* **Access:** Authenticated (`TEACHER` only)
* **Request Body:**
```json
{
  "title": "AI Diagnostics for Respiratory Anomalies",
  "description": "High-throughput anomaly detection...",
  "researchArea": "Healthcare AI",
  "role": "Principal Investigator",
  "fundingOrganization": "HEC NRPU",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2026-12-31T00:00:00.000Z",
  "status": "ONGOING"
}
```
* **Validation:** Enforces `startDate <= endDate`.

#### `PATCH /api/v1/research-projects/:id/status`
* **Access:** Authenticated (`TEACHER` owner only)
* **Request Body:** `{ "status": "ONGOING" | "COMPLETED" | "CANCELLED" }`

#### `PATCH /api/v1/research-projects/:id`
* **Access:** Authenticated (`TEACHER` owner only)

#### `DELETE /api/v1/research-projects/:id`
* **Access:** Authenticated (`TEACHER` owner or `ADMIN`)

#### `GET /api/v1/research-projects`
* **Access:** Authenticated

---

### 4.5 Supervisor Directory (`/api/v1/supervisors`)

#### `GET /api/v1/supervisors`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Parameters:** `departmentId`, `degreeLevel` (`BS | MS | PHD`), `isAvailable` (boolean), `search`, `page`, `limit`
* **Description:** Public campus supervisor directory. Enhances each supervisor with:
  - `availableSlots` (`maxCapacity - currentLoad`)
  - `verifiedPublicationsCount`
  - Research specializations & keywords
* **Privacy:** Private contact phone and office room numbers are omitted for students.

#### `GET /api/v1/supervisors/:id`
* **Access:** Authenticated
* **Description:** Full supervisor details including academic qualifications, verified publications list, ongoing projects, and available slots.

#### `GET /api/v1/supervisors/me/availability`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Fetches caller's supervisor settings and capacity.

#### `PATCH /api/v1/supervisors/me/availability`
* **Access:** Authenticated (`TEACHER` only)
* **Request Body:**
```json
{
  "isAvailableForSupervision": true,
  "eligibleDegreeLevels": ["BS", "MS", "PHD"],
  "supervisionAreas": ["Computer Vision", "Machine Learning"],
  "maximumSupervisionCapacity": 6,
  "preferredResearchTopics": ["Vision-Language Models", "Edge AI"]
}
```

#### `PATCH /api/v1/supervisors/:id/verification`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** `{ "supervisorStatus": "VERIFIED" | "REJECTED", "isActive": true | false }`

---

## 5. AI Supervisor Selection & FYP Proposals (`/api/v1/proposals`) (Step 5)

### 5.1 Student Endpoints

#### `POST /api/v1/proposals`
* **Access:** Authenticated (`STUDENT` only)
* **Constraint:** Single Active Proposal Rule (1:1 Lock). A student cannot submit if they have a proposal in `PENDING` or `ACCEPTED` status.
* **Request Body:**
```json
{
  "targetTeacherId": "6640abcd1234567890abcdef",
  "title": "Autonomous Drone Navigation via Deep Reinforcement Learning",
  "abstract": "This research investigates decentralized multi-agent reinforcement learning for autonomous robotic swarm coordination in GPS-denied environments.",
  "objectives": "1. Design policy network. 2. Implement simulated testbed. 3. Evaluate real-time latency.",
  "methodology": "PyTorch deep Q-learning, simulated environments in Gazebo, and ROS2 middleware."
}
```
* **Process:** Automatically invokes `AIService.analyzeProposal` to extract keywords, compute match score (0-100), and generate explainable suitability rationale against the supervisor's verified expertise and publications.
* **Response:** Returns created proposal with populated `aiAnalysis`.

#### `GET /api/v1/proposals/me`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Returns all proposals authored by the authenticated student, sorted by `createdAt: -1`.
* **Security:** Students can only view their own proposals.

#### `PATCH /api/v1/proposals/:id/withdraw`
* **Access:** Authenticated (`STUDENT` only)
* **Constraint:** Can only withdraw proposals in `PENDING` status. `ACCEPTED` proposals cannot be withdrawn directly.
* **Security:** Verifies proposal ownership. Students cannot withdraw another student's proposal.

---

### 5.2 Teacher Endpoints

#### `GET /api/v1/proposals/received`
* **Access:** Authenticated (`TEACHER` only)
* **Query Parameters:** `status` (`PENDING | ACCEPTED | REJECTED | WITHDRAWN | COMPLETED`), `page`, `limit`
* **Description:** Retrieves proposals submitted to the calling teacher, along with the supervisor's current load and capacity statistics.

#### `PATCH /api/v1/proposals/:id/review`
* **Access:** Authenticated (`TEACHER` only, designated supervisor)
* **Constraint:** Only `PENDING` proposals can be reviewed.
* **Request Body:**
```json
{
  "decision": "ACCEPT"
}
```
or
```json
{
  "decision": "REJECT",
  "rejectionReason": "Topic falls outside current laboratory hardware capabilities."
}
```
* **Capacity Management:**
  - On `ACCEPT`: Verifies `currentSupervisionLoad < maximumSupervisionCapacity`. Performs concurrency-safe atomic conditional increment (`$expr: { $lt: ['$currentSupervisionLoad', '$maximumSupervisionCapacity'] }`).
  - On `REJECT`: Rejection reason is mandatory (minimum 5 characters).
* **Security:** Unauthorized teachers attempting to review another teacher's proposal receive `HTTP 403 UNAUTHORIZED_REVIEWER`.

---

### 5.3 Administrative & Lifecycle Endpoints

#### `GET /api/v1/proposals/admin`
* **Access:** Authenticated (`ADMIN` only)
* **Query Parameters:** `status`, `departmentId`, `targetTeacherId`, `search`, `page`, `limit`
* **Description:** Institutional oversight of all proposals within the admin's university tenant.
* **Security:** Strict multi-tenant isolation enforced.

#### `PATCH /api/v1/proposals/:id/complete`
* **Access:** Authenticated (`ADMIN` or assigned `TEACHER`)
* **Constraint:** Proposal must be in `ACCEPTED` status.
* **Action:** Transitions proposal to `COMPLETED` and releases 1 supervision capacity slot back to the supervisor (`$inc: { currentSupervisionLoad: -1 }`).

#### `GET /api/v1/proposals/:id`
* **Access:** Authenticated (`STUDENT` author, assigned `TEACHER`, or institution `ADMIN`)
* **Description:** Returns full proposal details with complete AI compatibility report and review history.

---

## 6. Project Workspaces, Milestones & Meetings (`/api/v1/workspaces`) (Step 6)

### 6.1 Workspace Management

#### `GET /api/v1/workspaces/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Retrieves the authenticated student's active project workspace, populated proposal, supervisor details, milestone statistics (% progress, approved, submitted), and next scheduled sync meeting.

#### `GET /api/v1/workspaces/supervisor`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Retrieves all active student project workspaces supervised by the calling faculty member, with per-workspace milestone counts and next meeting records.

#### `GET /api/v1/workspaces/:id`
* **Access:** Authenticated (`STUDENT` owner, assigned `TEACHER`, or university `ADMIN`)
* **Description:** Retrieves full workspace details and populated student/supervisor records.

#### `PATCH /api/v1/workspaces/:id/status`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:** `{ "status": "IN_PROGRESS" | "COMPLETED" | "ON_HOLD" }`

---

### 6.2 Milestones & Deliverables

#### `POST /api/v1/workspaces/:workspaceId/milestones`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "title": "Sprint 1: Architecture & Database Schema",
  "description": "Deliver complete SRS, high-level architecture diagram, and database ERD.",
  "dueDate": "2026-11-25T00:00:00.000Z",
  "order": 1
}
```

#### `GET /api/v1/workspaces/:workspaceId/milestones`
* **Access:** Authenticated (`STUDENT` owner, assigned `TEACHER`, or `ADMIN`)
* **Description:** Returns all milestones assigned to the workspace, sorted by `order` and `dueDate`.

#### `PATCH /api/v1/workspaces/milestones/:id/submit`
* **Access:** Authenticated (assigned `STUDENT` only)
* **Constraint:** Milestone cannot be in `APPROVED` status.
* **Request Body:**
```json
{
  "submissionUrl": "https://github.com/student/fyp-repo",
  "submissionNotes": "Uploaded sprint 1 architecture specifications and ER diagrams."
}
```
* **Result:** Sets status to `SUBMITTED` and records `submittedAt`.

#### `PATCH /api/v1/workspaces/milestones/:id/review`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "decision": "APPROVED",
  "teacherFeedback": "Excellent work. Architecture meets all requirements."
}
```
or
```json
{
  "decision": "REVISION_REQUIRED",
  "teacherFeedback": "Please add cardinality annotations to the ER diagrams before approval."
}
```

---

### 6.3 Meeting Scheduler & Minutes

#### `POST /api/v1/workspaces/:workspaceId/meetings`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "title": "Sprint 2 Architecture Review & Blocker Resolution",
  "agenda": "Review database index configurations and discuss API authorization guards.",
  "scheduledAt": "2026-11-20T14:00:00.000Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij"
}
```

#### `GET /api/v1/workspaces/:workspaceId/meetings`
* **Access:** Authenticated (`STUDENT` owner, assigned `TEACHER`, or `ADMIN`)
* **Description:** Lists all meetings for the workspace, sorted by `scheduledAt: -1`.

#### `GET /api/v1/workspaces/meetings/my`
* **Access:** Authenticated (`STUDENT` or `TEACHER`)
* **Description:** Lists all scheduled meetings for the authenticated user across their active projects.

#### `PATCH /api/v1/workspaces/meetings/:id`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "status": "COMPLETED",
  "notes": "Agreed on REST guidelines. Student will prepare test suite by next week."
}
```

---

## 7. Academic LMS, Course Enrollment & Study Materials (Step 7 Scope)

### 7.1 Course Catalog Endpoints

#### `POST /api/v1/courses`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:**
```json
{
  "title": "Data Structures and Algorithms",
  "code": "CS-201",
  "creditHours": 3,
  "departmentId": "66420f1...a",
  "programId": "66420f2...b",
  "assignedTeacherId": "66420f3...c",
  "isActive": true
}
```
* **Success Response (201):** Returns created course document with unique compound code per university.

#### `GET /api/v1/courses`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Parameters:** `departmentId`, `programId`, `assignedTeacherId`, `isActive`, `search`, `page`, `limit`
* **Description:** Retrieves paginated course list with populated department, program, instructor, and active enrolled student count.

#### `GET /api/v1/courses/assigned`
* **Access:** Authenticated (`TEACHER` only)
* **Description:** Retrieves all courses designated to the authenticated instructor with material and enrollment counts.

#### `GET /api/v1/courses/:id`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Description:** Retrieves complete course details.

#### `PATCH /api/v1/courses/:id`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** Partial of course fields; allows reassigning faculty teacher or toggling active enrollment status.

#### `DELETE /api/v1/courses/:id`
* **Access:** Authenticated (`ADMIN` only)
* **Constraint:** Blocked with `HTTP 409` if active student enrollments exist.

---

### 7.2 Student Enrollment Endpoints

#### `POST /api/v1/enrollments`
* **Access:** Authenticated (`STUDENT` only)
* **Request Body:**
```json
{
  "courseId": "66420f1...a",
  "semesterId": "66420f2...b" // Optional; defaults to active university semester
}
```
* **Constraint:** Enforces `{ studentId, courseId, semesterId }` uniqueness. Prevents duplicate enrollments; allows re-activating previously dropped courses.

#### `GET /api/v1/enrollments/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Retrieves all course enrollments for the student, populated with course details, instructor, and semester info.

#### `GET /api/v1/enrollments/course/:courseId`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Returns the complete student roster enrolled in the course with student ID, name, email, and enrollment date.

#### `PATCH /api/v1/enrollments/:id/drop`
* **Access:** Authenticated (`STUDENT` owner)
* **Description:** Transitions enrollment status to `DROPPED` and records timestamp.

#### `PATCH /api/v1/enrollments/:id/status`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** `{ "status": "COMPLETED" }` (or `ENROLLED` / `DROPPED`).

---

### 7.3 Course Study Materials Endpoints

#### `POST /api/v1/course-materials`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "courseId": "66420f1...a",
  "title": "Lecture 01: Asymptotic Complexity & Big-O",
  "description": "Comprehensive slide deck covering growth of functions and recurrence relations.",
  "materialType": "SLIDES", // DOCUMENT | SLIDES | VIDEO_LINK | EXTERNAL_LINK
  "fileUrl": "https://storage.smartuni.edu/materials/cs201-lec01.pdf",
  "isPublished": true
}
```

#### `GET /api/v1/course-materials/course/:courseId`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Access Control:**
  - `STUDENT`: Must have active `ENROLLED` record in the course; receives only `isPublished: true` materials.
  - `TEACHER` (assigned) / `ADMIN`: Receives all materials (both published and drafts).
  - Unenrolled students are blocked with `HTTP 403 ENROLLMENT_REQUIRED`.

#### `GET /api/v1/course-materials/:id`
* **Access:** Authenticated
* **Description:** Returns single material details.

#### `PATCH /api/v1/course-materials/:id`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:** Partial of material fields; allows editing title, URL, type, or toggling `isPublished`.

#### `DELETE /api/v1/course-materials/:id`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Deletes the study material.

---

## 8. Examinations, Grading System & CGPA Calculator APIs (Step 8)

### 8.1 Examination Management Endpoints (`/api/v1/exams`)

#### `POST /api/v1/exams`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "courseId": "66420f1...a",
  "title": "Midterm Examination",
  "maxMarks": 100,
  "examDate": "2026-11-20T09:00:00.000Z",
  "description": "Covers Chapters 1 through 5, closed book, 90 minutes."
}
```
* **Response:** Returns created `IExam` document with HTTP 201.

#### `GET /api/v1/exams/course/:courseId`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Description:** Returns course metadata, assigned instructor, and array of scheduled exams along with graded student counts.

#### `GET /api/v1/exams/:id`
* **Access:** Authenticated
* **Description:** Retrieves exam detail by examination ID.

#### `PATCH /api/v1/exams/:id`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:** Partial exam updates (`title`, `maxMarks`, `examDate`, `description`).

#### `DELETE /api/v1/exams/:id`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Deletes exam and cascades removal of associated student results.

---

### 8.2 Student Exam Results Endpoints (`/api/v1/results`)

#### `POST /api/v1/results`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "examId": "664210a...b",
  "studentId": "66420c2...d",
  "marksObtained": 87.5,
  "remarks": "Excellent analysis of dynamic programming algorithms."
}
```
* **Validation:** $0 \le \text{marksObtained} \le \text{exam.maxMarks}$. Upserts if existing record found for the student and exam.

#### `POST /api/v1/results/batch`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Request Body:**
```json
{
  "examId": "664210a...b",
  "results": [
    { "studentId": "66420c2...d", "marksObtained": 91, "remarks": "Outstanding" },
    { "studentId": "66420c3...e", "marksObtained": 74, "remarks": "Good effort" }
  ]
}
```
* **Description:** Atomic batch persistence of class marks.

#### `GET /api/v1/results/exam/:examId`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Returns exam details, student roster for the course, and all submitted marks for grading grid population.

#### `GET /api/v1/results/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Returns list of all individual examination marks and instructor remarks obtained by the authenticated student across all enrolled courses.

---

### 8.3 Course Final Grades & Cumulative CGPA Endpoints (`/api/v1/grades`)

#### `POST /api/v1/grades/finalize/:courseId`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Aggregates all marks scored by enrolled students across all exams in the course:
  1. Computes total percentage: $\frac{\sum \text{marksObtained}}{\sum \text{maxMarks}} \times 100$.
  2. Maps percentage to HEC letter grade ($A, A-, B+, B, \dots, F$) and GPA ($4.00, \dots, 0.00$).
  3. Upserts official `Grade` records.
  4. Automatically transitions student course `Enrollment` status to `COMPLETED` with `completedAt` timestamp.
* **Response:** `{ course, finalizedCount, grades }`

#### `GET /api/v1/grades/course/:courseId`
* **Access:** Authenticated (assigned `TEACHER` or `ADMIN`)
* **Description:** Returns all published final grades for students enrolled in the specified course.

#### `GET /api/v1/grades/transcript/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Official academic transcript engine. Calculates:
  - Multi-semester grouping with semester name, academic year, and status.
  - Per-semester courses with credit hours, percentage, letter grade, GPA, and quality points.
  - Semester GPA ($SGPA$).
  - Cumulative Grade Point Average ($CGPA$).
  - Total Attempted Credits vs Earned Credits.
  - Academic Standing assessment (Dean's Honor List, Good Standing, Academic Warning, Academic Probation).

---

## 9. Fee Management, Challan Generation & Accounts APIs (Step 9)

### 9.1 Fee Structure Management Endpoints (`/api/v1/fees`)

#### `POST /api/v1/fees`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:**
```json
{
  "programId": "66420f1...a",
  "semesterId": "66420f2...b",
  "tuitionFee": 65000,
  "labFee": 5000,
  "libraryFee": 2000,
  "examFee": 3000
}
```
* **Validation:** $0 \le \text{fees}$, unique compound constraint `{ programId, semesterId }`.
* **Response:** Created `IFeeStructure` with populated program and semester metadata.

#### `GET /api/v1/fees`
* **Access:** Authenticated (`ADMIN`, `TEACHER`, `STUDENT`)
* **Query Params:** `programId`, `semesterId`
* **Description:** Returns list of fee structures matching criteria, sorted by creation date.

#### `GET /api/v1/fees/:id`
* **Access:** Authenticated
* **Description:** Retrieves single fee structure by ID.

#### `PATCH /api/v1/fees/:id`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:** Partial update of fee head amounts (`tuitionFee`, `labFee`, `libraryFee`, `examFee`).

#### `DELETE /api/v1/fees/:id`
* **Access:** Authenticated (`ADMIN` only)
* **Description:** Deletes fee structure. Blocked with `HTTP 400` if active student vouchers are linked to the structure.

---

### 9.2 Fee Voucher & Challan Endpoints (`/api/v1/vouchers`)

#### `POST /api/v1/vouchers/generate`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:**
```json
{
  "programId": "66420f1...a",
  "semesterId": "66420f2...b",
  "dueDate": "2026-12-15T00:00:00.000Z",
  "studentIds": ["66420c2...d"] // Optional: targeted students; omit for all enrolled cohort
}
```
* **Description:** Automated bulk voucher generator.
  1. Locates fee structure for program and semester.
  2. Queries enrolled students.
  3. Skips students who already hold a voucher for this semester.
  4. Generates unique voucher numbers (e.g., `FEE-2026-839210`).
* **Response:** `{ totalEligibleStudents, generatedCount, existingCount, vouchers }`

#### `PATCH /api/v1/vouchers/:id/pay`
* **Access:** Authenticated (`ADMIN` only)
* **Request Body:**
```json
{
  "paidAmount": 75000,
  "paymentDate": "2026-11-20T10:00:00.000Z",
  "paymentMethod": "BANK_TRANSFER", // BANK_TRANSFER | CASH | ONLINE_CARD | CHEQUE
  "bankReference": "TXN-98234190",
  "remarks": "Verified via Habib Metropolitan Bank branch slip"
}
```
* **Description:** Marks fee voucher as `PAID`, records payment audit fields, and reconciles student ledger. Blocked if voucher is already marked as `PAID`.

#### `GET /api/v1/vouchers`
* **Access:** Authenticated (`ADMIN` only)
* **Query Params:** `status`, `semesterId`, `programId`, `studentId`, `search`, `page`, `limit`
* **Description:** Accounts receivable management console. Dynamically re-evaluates unpaid vouchers with `dueDate < now()` as `OVERDUE`. Returns vouchers list with institutional KPI aggregation (`totalBilled`, `totalPaid`, `totalUnpaid`, `totalOverdue`).

#### `GET /api/v1/vouchers/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Personal student fee ledger. Evaluates overdue status, returns all issued vouchers (challans), and computes personal balance summary (`totalBilled`, `totalPaid`, `totalOutstanding`, `unpaidCount`).

#### `GET /api/v1/vouchers/:id`
* **Access:** Authenticated (`ADMIN` or owner `STUDENT`)
* **Description:** Retrieves complete voucher details for printable bank deposit challan generation.

---

## 10. To-Do Calendar & Academic Deadlines (Step 10 Endpoints)

### `POST /api/v1/calendar` (or `/api/v1/calendar/events`)
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Request Body:**
```json
{
  "title": "Complete Machine Learning Assignment 3",
  "description": "Implement backpropagation and compute gradient descent curves.",
  "eventDate": "2026-11-20T17:00:00.000Z",
  "endTime": "2026-11-20T19:00:00.000Z",
  "eventType": "DEADLINE", // TODO | DEADLINE | MEETING | EXAM
  "isCompleted": false,
  "relatedCourseId": "66420f1...a" // Optional
}
```
* **Validation:** Title is required (1-200 chars); eventDate is required ISO date.
* **Description:** Creates a personal calendar event or to-do item for the authenticated user.
* **Response:** `{ event: ICalendarEvent }`

### `GET /api/v1/calendar` (or `/api/v1/calendar/events`)
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Params:** `eventType`, `isCompleted`, `startDate`, `endDate`, `search`
* **Description:** Retrieves all personal calendar events belonging to the authenticated user within their university tenant, sorted chronologically.
* **Response:** `{ events: ICalendarEvent[] }`

### `GET /api/v1/calendar/events/month/:year/:month`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Path Params:** `year` (e.g. `2026`), `month` (e.g. `11` for November)
* **Description:** Dynamic unified month calendar view. Queries the user's personal events for the month and auto-synchronizes relevant course examinations (from LMS `Exam`), FYP supervisory meetings (from `Meeting`), and milestone deadlines (from `Milestone`).
* **Response:**
```json
{
  "events": [
    {
      "id": "67341...",
      "title": "Review Machine Learning Notes",
      "eventDate": "2026-11-15T09:00:00.000Z",
      "eventType": "TODO",
      "isCompleted": false,
      "isAutoSynced": false,
      "sourceModel": "CalendarEvent"
    },
    {
      "id": "exam-67342...",
      "title": "Exam: [CS-301] Midterm Examination",
      "eventDate": "2026-11-25T09:00:00.000Z",
      "eventType": "EXAM",
      "isCompleted": false,
      "isAutoSynced": true,
      "sourceModel": "Exam"
    }
  ],
  "year": 2026,
  "month": 11
}
```

### `GET /api/v1/calendar/:id` (or `/api/v1/calendar/events/:id`)
* **Access:** Authenticated (Owner only)
* **Description:** Retrieves single calendar event details. Blocked if requested by a different user.

### `PATCH /api/v1/calendar/:id` (or `/api/v1/calendar/events/:id`)
* **Access:** Authenticated (Owner only)
* **Request Body:** Partial `title`, `description`, `eventDate`, `endTime`, `eventType`, `isCompleted`.
* **Description:** Updates details of an existing personal event.

### `PATCH /api/v1/calendar/:id/toggle` (or `/api/v1/calendar/events/:id/toggle`)
* **Access:** Authenticated (Owner only)
* **Description:** Toggles the `isCompleted` boolean state of a calendar to-do item.
* **Response:** `{ event: ICalendarEvent }`

### `DELETE /api/v1/calendar/:id` (or `/api/v1/calendar/events/:id`)
* **Access:** Authenticated (Owner only)
* **Description:** Permanently removes a calendar event owned by the authenticated user.

---

## 11. AI University Chatbot & Help Desk (Step 11 Endpoints)

### `POST /api/v1/helpdesk/chat`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Request Body:**
```json
{
  "message": "How do I pay my tuition fee and download the challan?"
}
```
* **Validation:** `message` is required string (min 2 chars, max 1000 chars).
* **Description:** NLP Chatbot endpoint. Normalizes the question, removes common English stopwords, scores token intersection across university FAQs and keywords, and returns the top match or fallback guidance. If confidence is below 1.8, returns fallback answer with `suggestOpenTicket: true`.
* **Response (Match):**
```json
{
  "success": true,
  "data": {
    "reply": "Tuition fees can be paid by generating a voucher from the 'Fee Ledger & Challans' tab...",
    "category": "FEES",
    "confidence": 3.5,
    "suggestOpenTicket": false,
    "matchedQuestion": "How do I pay my semester tuition fee?"
  }
}
```
* **Response (Fallback):**
```json
{
  "success": true,
  "data": {
    "reply": "I'm sorry, I couldn't find a direct answer to your question in the SmartUni knowledge base...",
    "category": "GENERAL",
    "confidence": 0,
    "suggestOpenTicket": true
  }
}
```

### `POST /api/v1/helpdesk/tickets`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Request Body:**
```json
{
  "subject": "Payment Receipt Not Verifying",
  "description": "I submitted challan FEE-2026-0042 at Allied Bank but status is still UNPAID after 48 hours.",
  "priority": "HIGH",
  "category": "FEES"
}
```
* **Validation:** `subject` (min 5, max 200 chars), `description` (min 10, max 2000 chars), `priority` enum.
* **Description:** Creates an asynchronous support ticket scoped to the user's university.
* **Response:** `{ success: true, data: ISupportTicket }`

### `GET /api/v1/helpdesk/tickets/my`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Params:** `status`, `priority`
* **Description:** Fetches all tickets submitted by the authenticated user in the current university tenant.
* **Response:** `{ success: true, data: ISupportTicket[] }`

### `GET /api/v1/helpdesk/tickets`
* **Access:** Admin only (`ADMIN`)
* **Query Params:** `status`, `priority`, `search`
* **Description:** Administrative overview of all institutional support tickets across the university tenant, populated with submitter details.
* **Response:** `{ success: true, data: ISupportTicket[] }`

### `GET /api/v1/helpdesk/tickets/:id`
* **Access:** Authenticated (Ticket submitter or `ADMIN`)
* **Description:** Retrieves detailed ticket info including resolution status and administrator reply notes. Blocked for cross-user or cross-tenant access.

### `PATCH /api/v1/helpdesk/tickets/:id`
* **Access:** Admin only (`ADMIN`)
* **Request Body:**
```json
{
  "status": "RESOLVED",
  "priority": "HIGH",
  "adminResponse": "Verified bank deposit scroll. Voucher status updated to PAID."
}
```
* **Description:** Updates ticket status, priority, and adds administrator response. When status is transitioned to `RESOLVED` or `CLOSED`, automatically records `resolvedAt` timestamp and `resolvedBy` admin ID.
* **Response:** `{ success: true, data: ISupportTicket }`

### `GET /api/v1/helpdesk/faqs`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Params:** `category`
* **Description:** Returns all active institutional FAQs, organized by category. Automatically provisions default seeded knowledge base if no entries exist.
* **Response:** `{ success: true, data: IFAQ[] }`

---

## 12. Admin Analytics, Audit Logs & Reports (Step 12 Endpoints)

### `GET /api/v1/analytics/kpi`
* **Access:** Admin only (`ADMIN`)
* **Description:** Aggregates and returns core institutional KPIs and health telemetry for the administrative dashboard across academics, financials, support tickets, research/FYP, and system activity.
* **Response Body:**
```json
{
  "success": true,
  "data": {
    "academics": {
      "totalStudents": 1420,
      "totalTeachers": 86,
      "totalActiveCourses": 64,
      "totalDepartments": 8,
      "totalEnrollments": 4120
    },
    "financials": {
      "totalFeesBilled": 75000000,
      "totalFeesPaid": 58500000,
      "totalPendingFees": 16500000,
      "collectionRate": 78.0,
      "totalVouchers": 1420,
      "paidVouchers": 1108,
      "unpaidVouchers": 240,
      "overdueVouchers": 72
    },
    "support": {
      "activeTickets": 14,
      "totalTickets": 182,
      "resolvedTickets": 168,
      "resolutionRate": 92.3
    },
    "researchAndFyp": {
      "totalProposals": 124,
      "activeWorkspaces": 88,
      "completedWorkspaces": 32
    },
    "system": {
      "totalAuditLogs": 2410
    }
  }
}
```

### `GET /api/v1/analytics/logs`
* **Access:** Admin only (`ADMIN`)
* **Query Params:**
  - `action`: Filter by audit action (`CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `SYSTEM_ACTION`)
  - `targetEntity`: Filter by target model name (e.g., `Course`, `FeeVoucher`, `User`)
  - `actorId`: Filter events triggered by a specific user ObjectId
  - `startDate`: ISO timestamp lower bound
  - `endDate`: ISO timestamp upper bound
  - `search`: Case-insensitive substring match on entity name or metadata attributes
  - `page`: Page index (default: 1)
  - `limit`: Page size (default: 20, max: 100)
* **Description:** Retrieves paginated, sorted (`createdAt: -1`) system audit logs with populated actor identity.
* **Response Body:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "_id": "67341...",
        "universityId": "67340...",
        "actorId": {
          "_id": "67340...",
          "firstName": "Dr. Sarah",
          "lastName": "Ahmed",
          "email": "sarah.ahmed@nust.edu.pk",
          "role": "TEACHER"
        },
        "action": "CREATE",
        "targetEntity": "Course",
        "targetId": "67342...",
        "metadata": {
          "code": "CS-401",
          "title": "Advanced Operating Systems",
          "creditHours": 3
        },
        "createdAt": "2026-11-13T10:30:00.000Z"
      }
    ],
    "total": 45,
    "page": 1,
    "totalPages": 3,
    "limit": 15
  }
}
```

### `POST /api/v1/analytics/logs`
* **Access:** Admin only (`ADMIN`)
* **Request Body:**
```json
{
  "action": "SYSTEM_ACTION",
  "targetEntity": "Backup",
  "metadata": {
    "type": "DAILY_SNAPSHOT",
    "status": "COMPLETED",
    "bytes": 524288000
  }
}
```
* **Description:** Allows manual or automated administrative logging of system events into the immutable audit trail.
* **Response Body:** `{ success: true, data: IAuditLog }`

---

## 13. Alumni Portal & Job Board (Step 13 Endpoints)

### 13.1 Alumni Network & Profile Endpoints (`/api/v1/alumni`)

#### `POST /api/v1/alumni/profile`
* **Access:** Authenticated (`STUDENT` only)
* **Request Body:**
```json
{
  "graduationYear": 2024,
  "degreeCompleted": "BS Computer Science",
  "currentCompany": "Google",
  "currentRole": "Software Engineer II",
  "linkedInUrl": "https://linkedin.com/in/username",
  "isPublic": true,
  "bio": "Specializing in distributed systems and cloud infrastructure. Open to mentoring FYP students.",
  "skills": ["Go", "Kubernetes", "TypeScript", "Distributed Systems"]
}
```
* **Validation:** Graduation year must be between 1970 and 2050. `currentCompany` and `currentRole` are required.
* **Description:** Creates or updates the authenticated student's alumni profile.
* **Response:** `{ profile: IAlumniProfile }`

#### `GET /api/v1/alumni/my`
* **Access:** Authenticated (`STUDENT` only)
* **Description:** Retrieves the authenticated student's personal alumni profile (including private visibility settings).
* **Response:** `{ profile: IAlumniProfile | null }`

#### `GET /api/v1/alumni`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Params:** `graduationYear`, `company`, `search`, `page`, `limit`
* **Description:** Public directory of university alumni. Automatically enforces privacy shields by excluding records where `isPublic: false`. Supports regex search by name, role, company, degree, and technical skills.
* **Response:** `{ alumni: IAlumniProfile[], total: number, page: number, totalPages: number }`

#### `GET /api/v1/alumni/:id`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Description:** Retrieves complete profile details for a specific alumni record. If the profile is private, access is restricted to the profile owner or university administrators.
* **Response:** `{ profile: IAlumniProfile }`

---

### 13.2 Job Board & Career Opportunities (`/api/v1/jobs`)

#### `POST /api/v1/jobs`
* **Access:** Authenticated (`ADMIN`, `TEACHER`, or `STUDENT`)
* **Request Body:**
```json
{
  "title": "Junior Full-Stack Developer",
  "company": "DeepMind Innovations",
  "location": "Remote / Hybrid",
  "employmentType": "FULL_TIME", // FULL_TIME | PART_TIME | INTERNSHIP | CONTRACT
  "description": "Seeking motivated graduates to join our product engineering team working on modern TypeScript web applications.",
  "requirements": ["TypeScript", "React", "Node.js", "MongoDB"],
  "salaryRange": "$70,000 - $90,000 / yr",
  "applicationUrl": "https://careers.deepmind.com/jobs/123",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```
* **Validation:** Title and company required; description min 10 chars; valid `employmentType` enum; `expiresAt` ISO date.
* **Description:** Publishes a career opportunity to the university job board. Automatically associates `postedBy` with the authenticated user and scopes to their university tenant.
* **Response:** `{ job: IJobPosting }`

#### `GET /api/v1/jobs`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Query Params:** `employmentType`, `company`, `location`, `search`, `isActive`, `page`, `limit`
* **Description:** Lists job opportunities. By default returns active listings where `expiresAt >= now()`.
* **Response:** `{ jobs: IJobPosting[], total: number, page: number, totalPages: number }`

#### `GET /api/v1/jobs/:id`
* **Access:** Authenticated (`STUDENT`, `TEACHER`, `ADMIN`)
* **Description:** Retrieves detailed specifications for a single job opening.
* **Response:** `{ job: IJobPosting }`

#### `PATCH /api/v1/jobs/:id/close`
* **Access:** Authenticated (`ADMIN` or opportunity author)
* **Description:** Marks a job posting as closed (`isActive: false`). Enforces role security: students and teachers can only close listings they personally posted.
* **Response:** `{ job: IJobPosting }`

#### `DELETE /api/v1/jobs/:id`
* **Access:** Authenticated (`ADMIN` or opportunity author)
* **Description:** Permanently deletes a job posting from the university job board.
* **Response:** `{ success: true, message: "Job posting deleted successfully" }`







