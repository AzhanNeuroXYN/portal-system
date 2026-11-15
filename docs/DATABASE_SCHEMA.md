# Database Architecture & Schema Specification
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Document Version:** 1.5.0  
**Database Engine:** MongoDB 6.0+ (Mongoose ODM)  
**Multi-Tenant Strategy:** Shared Database with Tenant-Discriminator Compound Indexing (`universityId`)

---

## 1. Implemented Models (Steps 2, 3, & 4 Scope)

### 1.1 University (`universities`)
Represents an educational institution for multi-tenant isolation.
```typescript
interface IUniversity {
  _id: ObjectId;
  name: string;        // e.g., "National University of Sciences & Technology"
  code: string;        // e.g., "NUST", unique uppercase
  domain: string;      // e.g., "nust.edu.pk"
  address?: string;
  contactEmail?: string;
  phoneNumber?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { code: 1 } (unique), { domain: 1 }, { isActive: 1 }
```

### 1.2 User (`users`)
Multi-tenant user identity with Role-Based Access Control.
```typescript
interface IUser {
  _id: ObjectId;
  universityId: ObjectId;      // Ref: University
  email: string;
  passwordHash: string;        // Bcrypt (salt rounds: 12)
  role: UserRole;              // ADMIN | TEACHER | STUDENT
  firstName: string;
  lastName: string;
  identifier?: string;         // Student Roll Number or Teacher Employee ID
  status: AccountStatus;       // ACTIVE | PENDING | SUSPENDED
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { universityId: 1, email: 1 } (unique), { email: 1 }, { role: 1 }, { status: 1 }
```

### 1.3 RefreshToken (`refreshtokens`)
Cryptographically secure sessions with token rotation, TTL expiration, and reuse detection.
```typescript
interface IRefreshToken {
  _id: ObjectId;
  userId: ObjectId;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  isRevoked: boolean;
  replacedByTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { tokenHash: 1 } (unique), { familyId: 1 }, { userId: 1 }, { expiresAt: 1 } (TTL)
```

### 1.4 Department (`departments`)
Academic department/faculty partition within a university tenant.
```typescript
interface IDepartment {
  _id: ObjectId;
  universityId: ObjectId;
  name: string;
  code: string;
  description?: string;
  headOfDepartment?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { universityId: 1, code: 1 } (unique), { universityId: 1, isActive: 1 }
```

### 1.5 Degree Program (`programs`)
Academic curriculum offered by a department with degree level bounds.
```typescript
interface IProgram {
  _id: ObjectId;
  universityId: ObjectId;
  departmentId: ObjectId;
  name: string;
  code: string;
  degreeLevel: DegreeLevel;    // BS | MS | PHD | etc.
  durationYears: number;       // 1 - 7
  totalSemesters: number;      // 1 - 14
  totalCreditHours: number;    // 30 - 250
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { universityId: 1, code: 1 } (unique), { universityId: 1, departmentId: 1 }
```

### 1.6 Academic Semester (`academicsemesters`)
Academic semester or term schedule with registration dates and single active status policy.
```typescript
interface IAcademicSemester {
  _id: ObjectId;
  universityId: ObjectId;
  name: string;
  academicYear: string;
  semesterNumber?: number;
  startDate: Date;
  endDate: Date;
  registrationStartDate?: Date;
  registrationEndDate?: Date;
  status: SemesterStatus;      // UPCOMING | ACTIVE | COMPLETED
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes: { universityId: 1, name: 1, academicYear: 1 } (unique), { universityId: 1, status: 1 }
```

---

## 2. Step 4 Faculty & Research Models

### 2.1 Teacher Profile (`teacherprofiles`)
Full academic profile linked to the User account and parent Department.
```typescript
interface ITeacherProfile {
  _id: ObjectId;
  userId: ObjectId;                  // Ref: User (unique)
  universityId: ObjectId;            // Ref: University
  departmentId: ObjectId;            // Ref: Department
  designation: string;               // e.g. "Associate Professor"
  employeeId: string;                // Unique per university
  profilePhoto?: string;
  professionalSummary?: string;
  academicQualifications: Array<{
    degreeTitle: string;
    institution: string;
    fieldOfStudy: string;
    graduationYear: number;
    country?: string;
  }>;
  yearsOfExperience?: number;
  employmentType: EmploymentType;    // FULL_TIME | PART_TIME | VISITING | ADJUNCT | CONTRACT
  officeLocation?: string;           // Hidden from students
  officeHours?: string;
  contactEmail: string;
  contactNumber?: string;            // Hidden from students
  personalWebsite?: string;
  linkedInUrl?: string;
  googleScholarUrl?: string;
  orcidId?: string;
  profileVisibility: ProfileVisibility; // PUBLIC | CAMPUS_ONLY | PRIVATE
  verificationStatus: VerificationStatus; // PENDING | VERIFIED | REJECTED
  verificationNotes?: string;
  verifiedBy?: ObjectId;             // Ref: User (Admin)
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes:
// { universityId: 1, employeeId: 1 } (unique per university)
// { userId: 1 } (unique)
// { universityId: 1, departmentId: 1 }
// { universityId: 1, verificationStatus: 1 }
```

### 2.2 Research Expertise (`researchexpertises`)
Normalized research domains, specializations, and keywords.
```typescript
interface IResearchExpertise {
  _id: ObjectId;
  universityId: ObjectId;
  teacherProfileId: ObjectId;        // Ref: TeacherProfile
  userId: ObjectId;                  // Ref: User
  expertiseName: string;             // e.g. "Artificial Intelligence"
  category: string;                  // e.g. "Computer Science"
  description?: string;
  proficiencyLevel: ProficiencyLevel;// BEGINNER | INTERMEDIATE | ADVANCED | EXPERT
  researchKeywords: string[];
  createdAt: Date;
  updatedAt: Date;
}
// Indexes:
// { teacherProfileId: 1, expertiseName: 1 } (unique per teacher)
// { universityId: 1, category: 1 }
// Text index: { expertiseName: "text", category: "text", researchKeywords: "text" }
```

### 2.3 Research Publication (`researchpublications`)
Peer-reviewed scholarly output with verification lifecycle and citation identifiers.
```typescript
interface IResearchPublication {
  _id: ObjectId;
  universityId: ObjectId;
  teacherProfileId: ObjectId;
  userId: ObjectId;
  title: string;
  publicationType: PublicationType;  // JOURNAL_ARTICLE | CONFERENCE_PAPER | BOOK | etc.
  journalOrConference: string;
  publisher?: string;
  publicationYear: number;
  doi?: string;                      // Verified format: 10.xxxx/
  publicationUrl?: string;
  authors: string[];
  abstract?: string;
  verificationStatus: VerificationStatus; // PENDING | VERIFIED | REJECTED
  verificationNotes?: string;
  verifiedBy?: ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes:
// { teacherProfileId: 1, title: 1 }
// { universityId: 1, verificationStatus: 1 }
// Text index: { title: "text", abstract: "text", journalOrConference: "text" }
```

### 2.4 Research Project (`researchprojects`)
Funded research initiatives, industry grants, and lab projects.
```typescript
interface IResearchProject {
  _id: ObjectId;
  universityId: ObjectId;
  teacherProfileId: ObjectId;
  userId: ObjectId;
  title: string;
  description: string;
  researchArea: string;
  role: string;                      // e.g. "Principal Investigator"
  fundingOrganization?: string;      // e.g. "HEC NRPU"
  startDate: Date;
  endDate?: Date;                    // Validated: startDate <= endDate
  status: ProjectStatus;             // ONGOING | COMPLETED | CANCELLED
  projectUrl?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes:
// { teacherProfileId: 1, title: 1 }
// { universityId: 1, status: 1 }
// { universityId: 1, verificationStatus: 1 }
```

### 2.5 Supervisor Profile (`supervisorprofiles`)
Final Year Project (FYP) and postgraduate thesis intake capability and settings.
```typescript
interface ISupervisorProfile {
  _id: ObjectId;
  universityId: ObjectId;
  teacherProfileId: ObjectId;        // Ref: TeacherProfile (unique)
  userId: ObjectId;                  // Ref: User (unique)
  departmentId: ObjectId;            // Ref: Department
  isAvailableForSupervision: boolean;// Intake toggle
  eligibleDegreeLevels: DegreeLevel[]; // BS, MS, PHD
  supervisionAreas: string[];
  maximumSupervisionCapacity: number;// 1 - 20
  currentSupervisionLoad: number;    // Read-only system managed
  preferredResearchTopics: string[];
  supervisorStatus: VerificationStatus; // Admin verified
  isActive: boolean;                 // Directory visibility toggle
  verificationNotes?: string;
  verifiedBy?: ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
// Indexes:
// { universityId: 1, isAvailableForSupervision: 1 }
// { universityId: 1, departmentId: 1 }
// { universityId: 1, eligibleDegreeLevels: 1 }
```

---

## 3. Privacy & Security Rules

1. **Student Privacy Guard:** When any endpoint returns teacher or supervisor information to a student, backend serializers strip `contactNumber` and `officeLocation`.
2. **Teacher Ownership Enforcement:** A teacher cannot update or delete records (`TeacherProfile`, `ResearchExpertise`, `ResearchPublication`, `ResearchProject`, `SupervisorProfile`) belonging to another faculty member.
3. **Admin Verification Barrier:** Only administrators (`req.user.role === 'ADMIN'`) can transition any entity into `VERIFIED` status.

---

## 4. FYP Proposals & AI Matching Schema (Step 5 Scope)

### 4.1 FYP Proposal (`fypproposals`)
Represents a student's Final Year Project proposal, supervisor review decision, and AI compatibility analysis.

```typescript
export enum ProposalStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
  COMPLETED = 'COMPLETED',
}

export interface IAIAnalysis {
  summary: string;
  keywords: string[];
  matchingScore: number;       // Range: 0 to 100
  matchingExplanation: string;
  analyzedAt: Date;
  provider: string;           // "deterministic-fallback" or "gemini"
}

export interface IFYPProposal {
  _id: ObjectId;
  studentId: ObjectId;         // Ref: User
  targetTeacherId: ObjectId;   // Ref: User
  universityId: ObjectId;      // Ref: University
  departmentId?: ObjectId;     // Ref: Department
  programId?: ObjectId;        // Ref: Program
  academicSemesterId?: ObjectId; // Ref: AcademicSemester
  title: string;              // 5 - 200 chars
  abstract: string;           // 20 - 4000 chars
  objectives: string;         // 10 - 3000 chars
  methodology: string;        // 10 - 3000 chars
  status: ProposalStatus;     // PENDING | ACCEPTED | REJECTED | WITHDRAWN | COMPLETED
  rejectionReason?: string;   // Required when status is REJECTED
  aiAnalysis: IAIAnalysis;    // Autonomous or model-derived semantic report
  reviewedAt?: Date;
  reviewedBy?: ObjectId;      // Ref: User
  createdAt: Date;
  updatedAt: Date;
}
```

### 4.2 Database Indexes & Constraints
```typescript
// 1. Partial Unique Index: Single Active Proposal Rule (1:1 Lock)
// Guarantees at the database level that a student can only have ONE proposal
// in PENDING or ACCEPTED status across their academic program.
FYPProposalSchema.index(
  { studentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['PENDING', 'ACCEPTED'] },
    },
  }
);

// 2. Multi-Tenant Scoped Queries
FYPProposalSchema.index({ universityId: 1, status: 1 });
FYPProposalSchema.index({ targetTeacherId: 1, status: 1 });
FYPProposalSchema.index({ universityId: 1, departmentId: 1 });
FYPProposalSchema.index({ studentId: 1, createdAt: -1 });
```

### 4.3 Atomic Capacity Protection Strategy
To prevent double-counting or over-allocating supervisor capacity under concurrent review requests:
- **Query Filter:** `SupervisorProfile.findOneAndUpdate({ _id: supervisorId, $expr: { $lt: ['$currentSupervisionLoad', '$maximumSupervisionCapacity'] } }, { $inc: { currentSupervisionLoad: 1 } }, { new: true })`
- **Result:** If another thread accepts a proposal and exhausts the final slot, the update operation returns `null`, causing the service to cleanly abort and throw `HTTP 409 CAPACITY_EXCEEDED` before modifying the proposal status.

---

## 5. Project Workspaces, Milestones & Meetings (Step 6 Scope)

### 5.1 Project Workspace (`projectworkspaces`)
Auto-generated upon proposal acceptance (`decision === 'ACCEPT'`), establishing a persistent collaborative workspace between student and supervisor.

```typescript
export enum WorkspaceStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ON_HOLD = 'ON_HOLD',
}

export interface IProjectWorkspace {
  _id: ObjectId;
  proposalId: ObjectId;        // Ref: FYPProposal (unique 1:1)
  studentId: ObjectId;         // Ref: User (Student)
  supervisorId: ObjectId;      // Ref: User (Supervisor)
  universityId: ObjectId;      // Ref: University
  status: WorkspaceStatus;     // IN_PROGRESS | COMPLETED | ON_HOLD
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { proposalId: 1 } (unique: true)
// { universityId: 1, studentId: 1 }
// { universityId: 1, supervisorId: 1 }
// { universityId: 1, status: 1 }
```

### 5.2 Sprint Milestone (`milestones`)
Time-bounded sprint milestones managed by the supervisor, tracking deliverable submissions, feedback, and approval lifecycle.

```typescript
export enum MilestoneStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REVISION_REQUIRED = 'REVISION_REQUIRED',
}

export interface IMilestone {
  _id: ObjectId;
  workspaceId: ObjectId;        // Ref: ProjectWorkspace
  universityId: ObjectId;       // Ref: University
  title: string;               // 3 - 200 chars
  description: string;         // 5 - 3000 chars
  dueDate: Date;
  submissionUrl?: string;       // Link to GitHub/Drive/Overleaf
  submissionNotes?: string;
  submittedAt?: Date;
  status: MilestoneStatus;      // PENDING | SUBMITTED | APPROVED | REVISION_REQUIRED
  teacherFeedback?: string;
  reviewedAt?: Date;
  reviewedBy?: ObjectId;        // Ref: User (Supervisor)
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { workspaceId: 1, order: 1 }
// { workspaceId: 1, dueDate: 1 }
// { universityId: 1, status: 1 }
```

### 5.3 Supervisor Meeting & Minutes (`meetings`)
Scheduled sync sessions and post-meeting minutes between supervisor and student.

```typescript
export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface IMeeting {
  _id: ObjectId;
  workspaceId: ObjectId;        // Ref: ProjectWorkspace
  universityId: ObjectId;       // Ref: University
  supervisorId: ObjectId;       // Ref: User (Supervisor)
  studentId: ObjectId;          // Ref: User (Student)
  title: string;               // 3 - 200 chars
  agenda: string;              // 5 - 3000 chars
  scheduledAt: Date;
  meetingLink?: string;        // Google Meet / Zoom URL
  notes?: string;              // Post-meeting minutes / action items
  status: MeetingStatus;       // SCHEDULED | COMPLETED | CANCELLED
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { workspaceId: 1, scheduledAt: -1 }
// { universityId: 1, supervisorId: 1, scheduledAt: -1 }
// { universityId: 1, studentId: 1, scheduledAt: -1 }
// { universityId: 1, status: 1 }
```

---

## 6. Academic LMS, Course Enrollment & Study Materials (Step 7 Scope)

### 6.1 Academic Course (`courses`)
University course catalog offering managed by administrators, linked to department and degree program, with faculty teacher assignment.

```typescript
export interface ICourse {
  _id: ObjectId;
  universityId: ObjectId;       // Ref: University
  departmentId: ObjectId;       // Ref: Department
  programId: ObjectId;          // Ref: Program
  title: string;                // 3 - 200 chars
  code: string;                 // e.g. "CS-301", uppercase, unique per university
  creditHours: number;          // 1 - 6
  assignedTeacherId?: ObjectId; // Ref: User (TEACHER role)
  isActive: boolean;            // Active enrollment toggle (default true)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { universityId: 1, code: 1 } (unique: true)
// { universityId: 1, departmentId: 1 }
// { universityId: 1, programId: 1 }
// { universityId: 1, assignedTeacherId: 1 }
// { universityId: 1, isActive: 1 }
// Text index: { title: "text", code: "text" }
```

### 6.2 Course Enrollment (`enrollments`)
Student enrollment records tracking semester registration, active status, drop history, and completion.

```typescript
export enum EnrollmentStatus {
  ENROLLED = 'ENROLLED',
  DROPPED = 'DROPPED',
  COMPLETED = 'COMPLETED',
}

export interface IEnrollment {
  _id: ObjectId;
  studentId: ObjectId;          // Ref: User (STUDENT role)
  courseId: ObjectId;           // Ref: Course
  semesterId: ObjectId;         // Ref: AcademicSemester
  universityId: ObjectId;       // Ref: University
  enrollmentDate: Date;         // Default Date.now
  status: EnrollmentStatus;     // ENROLLED | DROPPED | COMPLETED
  droppedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { studentId: 1, courseId: 1, semesterId: 1 } (unique: true)
// { universityId: 1, courseId: 1, status: 1 }
// { universityId: 1, studentId: 1, status: 1 }
// { universityId: 1, semesterId: 1 }
```

### 6.3 Course Material (`coursematerials`)
Study materials, slides, lecture recordings, reading notes, and reference links uploaded by the assigned instructor or administrator.

```typescript
export enum MaterialType {
  DOCUMENT = 'DOCUMENT',
  SLIDES = 'SLIDES',
  VIDEO_LINK = 'VIDEO_LINK',
  EXTERNAL_LINK = 'EXTERNAL_LINK',
}

export interface ICourseMaterial {
  _id: ObjectId;
  courseId: ObjectId;           // Ref: Course
  uploaderId: ObjectId;         // Ref: User (Instructor or Admin)
  universityId: ObjectId;       // Ref: University
  title: string;                // 3 - 200 chars
  description?: string;         // Max 2000 chars
  materialType: MaterialType;   // DOCUMENT | SLIDES | VIDEO_LINK | EXTERNAL_LINK
  fileUrl: string;              // Direct URL / Storage URI
  isPublished: boolean;         // Default true (unpublished hidden from students)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { courseId: 1, isPublished: 1 }
// { universityId: 1, courseId: 1 }
// { uploaderId: 1 }
```

### 6.4 Material Access Control Strategy
- **Student Access Barrier:** Students must have an active enrollment (`status: 'ENROLLED'`) in the course to fetch study materials. Unenrolled students are rejected with `HTTP 403 ENROLLMENT_REQUIRED`.
- **Visibility Filtering:** Students only receive materials where `isPublished === true`. Assigned instructors and administrators receive all materials, including drafts.
- **Instructor Authorization:** Teachers can only upload or modify materials for courses where they are the designated `assignedTeacherId`.

---

## 7. Step 8 Models: Examinations, Grading System & CGPA Calculator

### 7.1 Course Examination (`exams`)
Examinations scheduled by course instructors or administrators (quizzes, midterms, final exams, assignments).

```typescript
export interface IExam {
  _id: ObjectId;
  courseId: ObjectId;           // Ref: Course
  teacherId: ObjectId;          // Ref: User (Assigned TEACHER or ADMIN)
  universityId: ObjectId;       // Ref: University
  title: string;                // e.g., "Midterm Examination", "Quiz 1", "Final Exam"
  maxMarks: number;             // Total possible score (1 to 500)
  examDate: Date;               // Scheduled date of examination
  description?: string;         // Instructions, topics, or rubric
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { courseId: 1, examDate: -1 }
// { universityId: 1, courseId: 1 }
// { teacherId: 1 }
```

### 7.2 Student Examination Result (`results`)
Individual student performance record for a specific examination.

```typescript
export interface IResult {
  _id: ObjectId;
  examId: ObjectId;             // Ref: Exam
  studentId: ObjectId;          // Ref: User (STUDENT role)
  courseId: ObjectId;           // Ref: Course (Denormalized for quick querying)
  universityId: ObjectId;       // Ref: University
  marksObtained: number;        // Must satisfy 0 <= marksObtained <= exam.maxMarks
  remarks?: string;             // Qualitative instructor feedback / breakdown
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { examId: 1, studentId: 1 } (unique: true)
// { universityId: 1, studentId: 1 }
// { courseId: 1, studentId: 1 }
```

### 7.3 Final Course Grade (`grades`)
Official recorded course grade, letter grade, and grade points finalized at term completion.

```typescript
export interface IGrade {
  _id: ObjectId;
  studentId: ObjectId;          // Ref: User (STUDENT role)
  courseId: ObjectId;           // Ref: Course
  semesterId: ObjectId;         // Ref: AcademicSemester
  universityId: ObjectId;       // Ref: University
  totalMarks: number;           // Final aggregated percentage (0.0 to 100.0%)
  gradeLetter: string;          // A, A-, B+, B, B-, C+, C, C-, D, F
  gpa: number;                  // Grade point on 4.00 scale (4.00 down to 0.00)
  finalizedBy: ObjectId;        // Ref: User (Teacher/Admin who published grade)
  finalizedAt: Date;            // Grade publishing timestamp
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { studentId: 1, courseId: 1 } (unique: true)
// { universityId: 1, studentId: 1, semesterId: 1 }
// { courseId: 1 }
```

### 7.4 Standard HEC Grading Scale & Quality Point Formulae
SmartUni enforces the international / HEC standard relative and absolute grading criteria:

| Percentage Range | Grade Letter | Grade Point (GPA) | Academic Standing Evaluation |
| :--- | :--- | :--- | :--- |
| $\ge 85\%$ | **A** | **4.00** | Exceptional / Outstanding |
| $80\% - 84\%$ | **A-** | **3.70** | Excellent |
| $75\% - 79\%$ | **B+** | **3.30** | Very Good |
| $70\% - 74\%$ | **B** | **3.00** | Good |
| $65\% - 69\%$ | **B-** | **2.70** | Above Average |
| $61\% - 64\%$ | **C+** | **2.30** | Average |
| $58\% - 60\%$ | **C** | **2.00** | Satisfactory |
| $55\% - 57\%$ | **C-** | **1.70** | Minimum Passing |
| $50\% - 54\%$ | **D** | **1.00** | Marginal Pass |
| $< 50\%$ | **F** | **0.00** | Failing (No Credit Earned) |

#### Mathematical Formulations:
1. **Course Overall Percentage:**
   $$\text{Total Marks } \% = \left(\frac{\sum \text{Marks Obtained}}{\sum \text{Max Marks}}\right) \times 100$$
2. **Quality Points ($QP$):**
   $$QP = \text{Credit Hours} \times \text{GPA}$$
3. **Semester GPA ($SGPA$):**
   $$SGPA = \frac{\sum_{i=1}^{n} (Credits_i \times GPA_i)}{\sum_{i=1}^{n} Credits_i}$$
4. **Cumulative CGPA ($CGPA$):**
   $$CGPA = \frac{\sum_{\text{all semesters}} Quality Points}{\sum_{\text{all semesters}} Attempted Credits}$$
5. **Academic Standing Rules:**
   - $CGPA \ge 3.80$: **Dean's Honor List**
   - $CGPA \ge 2.00$: **Good Standing**
   - $1.70 \le CGPA < 2.00$: **Academic Warning**
   - $CGPA < 1.70$: **Academic Probation**

---

## 8. Step 9 Models: Fee Management, Challan Generation & Accounts

### 8.1 Fee Structure (`feestructures`)
Defines the institutional fee schedule per degree program and academic semester.

```typescript
export interface IFeeStructure {
  _id: ObjectId;
  programId: ObjectId;          // Ref: Program
  semesterId: ObjectId;         // Ref: AcademicSemester
  universityId: ObjectId;       // Ref: University
  tuitionFee: number;           // Core tuition charges
  labFee: number;               // Lab and computational resources (default 0)
  libraryFee: number;           // Library access & digital subscriptions (default 0)
  examFee: number;              // Exam administration dues (default 0)
  totalFee: number;             // Virtual: tuitionFee + labFee + libraryFee + examFee
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { programId: 1, semesterId: 1 } (unique: true)
// { universityId: 1, programId: 1 }
// { universityId: 1, semesterId: 1 }
```

### 8.2 Fee Voucher / Challan (`feevouchers`)
Represents individual student payable fee vouchers formatted for banking clearance and automated ledger tracking.

```typescript
export enum VoucherStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

export interface IFeeVoucher {
  _id: ObjectId;
  studentId: ObjectId;          // Ref: User (STUDENT role)
  semesterId: ObjectId;         // Ref: AcademicSemester
  programId?: ObjectId;         // Ref: Program
  feeStructureId?: ObjectId;    // Ref: FeeStructure
  universityId: ObjectId;       // Ref: University
  voucherNumber: string;        // Unique formatted string: FEE-YYYY-XXXXXX
  totalAmount: number;          // Total payable dues
  tuitionFee: number;           // Itemized tuition component
  labFee: number;               // Itemized laboratory component
  libraryFee: number;           // Itemized library component
  examFee: number;              // Itemized examination component
  issueDate: Date;              // Voucher generation date (default Date.now)
  dueDate: Date;                // Payment deadline
  status: VoucherStatus;        // UNPAID | PAID | OVERDUE (default UNPAID)
  paymentDate?: Date;           // Timestamp when payment was verified
  paidAmount?: number;          // Amount deposited
  paymentMethod?: string;       // BANK_TRANSFER | CASH | ONLINE_CARD | CHEQUE
  bankReference?: string;       // Deposit receipt number or transaction reference
  remarks?: string;             // Audit remarks
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { studentId: 1, semesterId: 1 } (unique: true)
// { voucherNumber: 1 } (unique: true)
// { universityId: 1, status: 1 }
// { universityId: 1, semesterId: 1 }
// { universityId: 1, voucherNumber: 1 }
```

### 8.3 Financial Lifecycle & Overdue Engine
- **Bulk Challan Generation:** Automatically queries enrolled cohorts for a degree program and semester, verifies the fee structure, applies deduplication (`{ studentId, semesterId }`), and generates unique voucher numbers.
- **Dynamic Overdue Tracking:** When student ledgers or accounts rosters are queried, unpaid vouchers with `dueDate < now()` automatically transition to `OVERDUE`.
- **Payment Verification:** Accounts administration records verified deposits, logging payment date, transaction reference, and clearing status to `PAID`.

---

## 10. To-Do Calendar & Deadlines (Step 10 Scope)

### 10.1 Calendar Event (`calendarevents`)
Manages personal tasks, academic deadlines, and contextual links to degree courses or FYP workspaces.

```typescript
export enum CalendarEventType {
  TODO = 'TODO',
  DEADLINE = 'DEADLINE',
  MEETING = 'MEETING',
  EXAM = 'EXAM',
}

export interface ICalendarEvent {
  _id: ObjectId;
  userId: ObjectId;             // Ref: User (Owner)
  universityId: ObjectId;       // Ref: University (Multi-Tenant Scoping)
  title: string;                // Event title (max 200 chars)
  description?: string;         // Optional notes (max 1000 chars)
  eventDate: Date;              // Event scheduled timestamp
  endTime?: Date;               // Optional conclusion timestamp
  eventType: CalendarEventType; // TODO | DEADLINE | MEETING | EXAM (default: TODO)
  isCompleted: boolean;         // Completion state toggle (default: false)
  relatedCourseId?: ObjectId;   // Ref: Course (optional academic contextual link)
  relatedWorkspaceId?: ObjectId;// Ref: ProjectWorkspace (optional FYP contextual link)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { userId: 1, eventDate: 1 }
// { universityId: 1, userId: 1, eventDate: 1 }
// { userId: 1, isCompleted: 1 }
```

### 10.2 Unified Auto-Sync Hub
- **Dynamic Cross-Model Aggregation:** When querying month grids (`GET /api/v1/calendar/events/month/:year/:month`), the backend dynamically combines:
  1. Personal `CalendarEvent` records owned by the authenticated user.
  2. Scheduled course examinations from `Exam` (enrolled courses for students, created/assigned courses for teachers, institutional exams for administrators).
  3. Formal supervisory meetings from `Meeting` where the user is either the student or the supervisor.
  4. Project milestone deliverables from `Milestone` belonging to the user's active `ProjectWorkspace`.
- **Chronological Sorting:** All unified items are sorted in ascending date order.
- **Strict User & Tenant Isolation:** Users can only query, modify, toggle, or delete their own calendar events, enclosed within their university tenant boundary.

---

## 11. AI University Chatbot & Help Desk (Step 11 Scope)

### 11.1 FAQ Knowledge Base (`faqs`)
Represents categorized domain knowledge and institutional guidance with keyword indexing for fast retrieval.

```typescript
export enum FAQCategory {
  ADMISSIONS = 'ADMISSIONS',
  FEES = 'FEES',
  ACADEMICS = 'ACADEMICS',
  TECHNICAL = 'TECHNICAL',
  GENERAL = 'GENERAL',
}

export interface IFAQ {
  _id: ObjectId;
  universityId: ObjectId;       // Ref: University (Multi-Tenant Scoping)
  question: string;             // Institutional query prompt
  answer: string;               // Direct answer or policy guideline
  category: FAQCategory;        // ADMISSIONS | FEES | ACADEMICS | TECHNICAL | GENERAL
  keywords: string[];           // Tokenized search keywords (normalized lowercase)
  isActive: boolean;            // Visibility state (default: true)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { universityId: 1, category: 1, isActive: 1 }
// { universityId: 1, keywords: 1 }
// { question: 'text', answer: 'text' }
```

### 11.2 Support Ticket (`supporttickets`)
Manages asynchronous help desk queries and resolution workflows with priority and status transitions.

```typescript
export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export interface ISupportTicket {
  _id: ObjectId;
  userId: ObjectId;             // Ref: User (Submitter)
  universityId: ObjectId;       // Ref: University (Multi-Tenant Scoping)
  subject: string;              // Issue headline (max 200 chars)
  description: string;          // Full problem narrative (max 2000 chars)
  status: TicketStatus;         // OPEN | IN_PROGRESS | RESOLVED | CLOSED (default: OPEN)
  priority: TicketPriority;     // LOW | MEDIUM | HIGH (default: MEDIUM)
  category?: string;            // Optional domain classification
  adminResponse?: string;       // Resolution notes or staff reply
  resolvedAt?: Date;            // Resolution completion timestamp
  resolvedBy?: ObjectId;        // Ref: User (Administrator who closed ticket)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { universityId: 1, status: 1 }
// { userId: 1, status: 1 }
// { universityId: 1, priority: 1, status: 1 }
// { universityId: 1, createdAt: -1 }
```

### 11.3 NLP Scoring & Self-Healing Help Desk
- **Keyword Scoring Engine:** Tokenizes user prompt, strips standard English stopwords (50+ words), stems and matches against stored keywords and question text. Computes intersection scores and confidence ratings.
- **Auto-Fallback & Escalation:** Inquiries scoring below confidence threshold (1.8) return a polite fallback indicating AI could not confidently resolve the question, along with a recommendation (`suggestOpenTicket: true`) and pre-filled ticket dialog prompt.
- **Tenant Auto-Seeding:** If a university tenant has zero active FAQs, the system automatically initializes 9 standard institutional FAQ entries covering tuition challans, LMS course registration, FYP supervisor matching, transcript generation, and IT account recovery.

---

## 12. Admin Analytics, Audit Logs & Reports (Step 12 Scope)

### 12.1 Audit Log (`auditlogs`)
Provides an immutable chronological audit trail of administrative, financial, academic, and authentication actions within each university tenant.

```typescript
export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  SYSTEM_ACTION = 'SYSTEM_ACTION',
}

export interface IAuditLog {
  _id: ObjectId;
  universityId: ObjectId;       // Ref: University (Multi-Tenant Scoping)
  actorId: ObjectId;            // Ref: User (Actor who triggered the event)
  action: AuditAction;          // CREATE | UPDATE | DELETE | LOGIN | SYSTEM_ACTION
  targetEntity: string;         // e.g., 'Course', 'FeeVoucher', 'User', 'SupportTicket'
  targetId?: ObjectId;          // Optional target record identifier
  metadata?: Record<string, any>; // JSON metadata payload (e.g. previous state, diff, IP)
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { universityId: 1, createdAt: -1 }
// { universityId: 1, action: 1 }
// { universityId: 1, targetEntity: 1 }
// { actorId: 1, createdAt: -1 }
```

### 12.2 Analytics Aggregation & Telemetry Engine
- **Cross-Module Aggregation:** The Analytics engine queries across `User`, `Course`, `Department`, `Enrollment`, `FeeVoucher`, `SupportTicket`, `FYPProposal`, and `ProjectWorkspace` models to provide aggregated KPIs for the executive admin dashboard.
- **Financial Metric Integrity:** Automatically calculates total billed, total paid, pending balances, and collection rates with strict zero-division protection.
- **Non-Blocking Audit Injection:** High-impact business services (e.g., course creation, fee payment verification) inject audit logs asynchronously without blocking or failing primary transactions.

---

## 13. Alumni Portal & Job Board (Step 13 Scope)

### 13.1 Alumni Profile (`alumniprofiles`)
Maintains career progression, employment data, technical specializations, and directory privacy settings for graduated students.

```typescript
export interface IAlumniProfile {
  _id: ObjectId;
  studentId: ObjectId;          // Ref: User (Student) - unique
  universityId: ObjectId;       // Ref: University
  graduationYear: number;       // Validated between 1970 and 2050
  degreeCompleted: string;      // e.g. "BS Computer Science"
  currentCompany: string;       // Employer or organization name
  currentRole: string;          // Job title or designation
  linkedInUrl?: string;         // Professional profile URL
  isPublic: boolean;            // Privacy shield: true = visible in directory (default true)
  bio?: string;                 // Career overview and mentorship background (max 1000 chars)
  skills: string[];             // Specialized skill tags
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { studentId: 1 } (unique: true)
// { universityId: 1, isPublic: 1 }
// { universityId: 1, graduationYear: -1 }
// { universityId: 1, currentCompany: 1 }
```

### 13.2 Job Posting (`jobpostings`)
Maintains employment openings, internships, and contractual opportunities posted by university faculty, administration, or alumni.

```typescript
export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  INTERNSHIP = 'INTERNSHIP',
  CONTRACT = 'CONTRACT',
}

export interface IJobPosting {
  _id: ObjectId;
  postedBy: ObjectId;           // Ref: User (Admin, Teacher, or Student/Alumni)
  universityId: ObjectId;       // Ref: University
  title: string;                // Job title (max 150 chars)
  company: string;              // Employer or organization
  location: string;             // Work arrangement / city (e.g. Remote, Hybrid)
  employmentType: EmploymentType; // FULL_TIME | PART_TIME | INTERNSHIP | CONTRACT
  description: string;          // Full role details & specifications (max 5000 chars)
  requirements: string[];       // Tagged qualification bullets
  salaryRange?: string;         // Compensation package description
  applicationUrl: string;       // Direct URL or contact email
  isActive: boolean;            // Status toggle (default true)
  expiresAt: Date;              // Application cutoff date
  createdAt: Date;
  updatedAt: Date;
}

// Indexes:
// { universityId: 1, isActive: 1, expiresAt: 1 }
// { postedBy: 1 }
// { universityId: 1, employmentType: 1 }
// { universityId: 1, company: 1 }
```

### 13.3 Career Engine & Privacy Shields
- **Student Privacy Shield:** Profiles with `isPublic: false` are strictly omitted from public directory queries.
- **Auto-Expiration Filter:** Job board queries automatically restrict listings to `isActive: true` and `expiresAt: { $gte: new Date() }` unless explicitly overridden by authorized posters/admins.
- **Opportunity Ownership Guard:** Only the author of the job posting or an administrator can close (`isActive: false`) or permanently delete an opportunity.







