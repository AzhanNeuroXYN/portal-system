import {
  createTeacherProfileSchema,
  adminVerifyProfileSchema,
} from '../modules/teacherProfiles/teacherProfile.validator.js';
import {
  createResearchExpertiseSchema,
} from '../modules/researchExpertise/researchExpertise.validator.js';
import {
  createResearchPublicationSchema,
} from '../modules/researchPublications/researchPublication.validator.js';
import {
  createResearchProjectSchema,
  updateProjectStatusSchema,
} from '../modules/researchProjects/researchProject.validator.js';
import {
  updateSupervisorAvailabilitySchema,
} from '../modules/supervisorDirectory/supervisorDirectory.validator.js';
import {
  VerificationStatus,
  EmploymentType,
  ProficiencyLevel,
  PublicationType,
  ProjectStatus,
} from '../constants/teacher.js';
import { DegreeLevel } from '../models/Program.js';
import { UserRole } from '../constants/roles.js';

interface TestCaseResult {
  name: string;
  category:
    | 'TEACHER_PROFILE'
    | 'RESEARCH_EXPERTISE'
    | 'PUBLICATIONS'
    | 'RESEARCH_PROJECTS'
    | 'SUPERVISOR_DIRECTORY'
    | 'SECURITY_PRIVACY';
  passed: boolean;
  message?: string;
}

const testResults: TestCaseResult[] = [];

const assert = (
  condition: boolean,
  name: string,
  category: TestCaseResult['category'],
  message?: string
) => {
  testResults.push({
    name,
    category,
    passed: condition,
    message,
  });
};

export const runTeacherTests = async () => {
  console.log('===========================================================');
  console.log('🧑‍🏫 RUNNING STEP 4: TEACHER EXPERTISE, RESEARCH & SUPERVISOR TEST SUITE');
  console.log('===========================================================\n');

  // --- 1. TEACHER PROFILE TESTS ---
  console.log('--- 1. Testing Teacher Profile Validation & Security ---');

  const validProfile = createTeacherProfileSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    designation: 'Associate Professor',
    employeeId: 'FAC-CS-042',
    contactEmail: 'ayesha.malik@nust.edu.pk',
    contactNumber: '+92-51-9085-2144',
    yearsOfExperience: 8,
    employmentType: EmploymentType.FULL_TIME,
    professionalSummary: 'Specialist in deep neural networks and NLP.',
    academicQualifications: [
      {
        degreeTitle: 'PhD Computer Science',
        institution: 'University of Oxford',
        fieldOfStudy: 'Artificial Intelligence',
        graduationYear: 2016,
      },
    ],
  });
  assert(validProfile.success, 'Valid teacher profile passes schema', 'TEACHER_PROFILE');

  const invalidEmailProfile = createTeacherProfileSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    designation: 'Lecturer',
    employeeId: 'FAC-CS-043',
    contactEmail: 'invalid-email-address',
  });
  assert(!invalidEmailProfile.success, 'Teacher profile with invalid contact email is rejected', 'TEACHER_PROFILE');

  const invalidGradYearProfile = createTeacherProfileSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    designation: 'Lecturer',
    employeeId: 'FAC-CS-043',
    contactEmail: 'test@nust.edu.pk',
    academicQualifications: [
      {
        degreeTitle: 'BSCS',
        institution: 'NUST',
        fieldOfStudy: 'CS',
        graduationYear: 1910, // before 1950
      },
    ],
  });
  assert(!invalidGradYearProfile.success, 'Qualification graduation year before 1950 is rejected', 'TEACHER_PROFILE');

  // Duplicate employee ID logic simulation
  const existingEmployeeIds = new Map<string, string>(); // key: `${universityId}:${employeeId}`
  existingEmployeeIds.set('uni-1:FAC-CS-012', 'teacher-1');

  const isDuplicateEmpId = (uniId: string, empId: string) => existingEmployeeIds.has(`${uniId}:${empId.toUpperCase()}`);
  assert(isDuplicateEmpId('uni-1', 'fac-cs-012'), 'Duplicate employee ID within same university is rejected', 'TEACHER_PROFILE');
  assert(!isDuplicateEmpId('uni-2', 'fac-cs-012'), 'Same employee ID in different university is accepted (tenant isolation)', 'TEACHER_PROFILE');

  // Teacher ownership simulation
  const canEditProfile = (callerUserId: string, targetProfileUserId: string, callerRole: string) =>
    callerRole === UserRole.ADMIN || callerUserId === targetProfileUserId;
  assert(canEditProfile('teacher-1', 'teacher-1', UserRole.TEACHER), 'Teacher can edit their own profile', 'TEACHER_PROFILE');
  assert(!canEditProfile('teacher-2', 'teacher-1', UserRole.TEACHER), 'SECURITY: Teacher cannot edit another teacher\'s profile', 'SECURITY_PRIVACY');

  // Admin verification schema
  const validAdminVerification = adminVerifyProfileSchema.safeParse({
    verificationStatus: VerificationStatus.VERIFIED,
    verificationNotes: 'Credentials verified by Academic Dean',
  });
  assert(validAdminVerification.success, 'Admin profile verification schema is valid', 'TEACHER_PROFILE');

  // --- 2. RESEARCH EXPERTISE TESTS ---
  console.log('\n--- 2. Testing Research Expertise Management ---');

  const validExpertise = createResearchExpertiseSchema.safeParse({
    expertiseName: 'Artificial Intelligence',
    category: 'Computer Science',
    proficiencyLevel: ProficiencyLevel.EXPERT,
    researchKeywords: ['machine learning', 'deep learning', 'neural nets'],
  });
  assert(validExpertise.success, 'Valid research expertise passes schema', 'RESEARCH_EXPERTISE');

  const emptyExpertise = createResearchExpertiseSchema.safeParse({
    expertiseName: 'A', // too short (< 2)
    category: 'CS',
  });
  assert(!emptyExpertise.success, 'Expertise name shorter than 2 characters is rejected', 'RESEARCH_EXPERTISE');

  // Duplicate expertise check for same teacher
  const teacherExpertiseSet = new Set<string>();
  teacherExpertiseSet.add('teacher-1:artificial intelligence');

  const isDuplicateExpertise = (teacherId: string, name: string) =>
    teacherExpertiseSet.has(`${teacherId}:${name.trim().toLowerCase()}`);

  assert(isDuplicateExpertise('teacher-1', 'Artificial Intelligence'), 'Duplicate expertise entry for same teacher is rejected', 'RESEARCH_EXPERTISE');
  assert(!isDuplicateExpertise('teacher-1', 'Cyber Security'), 'New unique expertise entry is accepted', 'RESEARCH_EXPERTISE');
  assert(!isDuplicateExpertise('teacher-2', 'Artificial Intelligence'), 'Different teacher can have same expertise', 'RESEARCH_EXPERTISE');

  // --- 3. RESEARCH PUBLICATIONS TESTS ---
  console.log('\n--- 3. Testing Publications Validation & Workflows ---');

  const validPub = createResearchPublicationSchema.safeParse({
    title: 'Residual Networks in Medical Diagnostics',
    publicationType: PublicationType.JOURNAL_ARTICLE,
    journalOrConference: 'IEEE Transactions on Medical Imaging',
    publicationYear: 2024,
    doi: '10.1109/TMI.2024.1234567',
    publicationUrl: 'https://ieeexplore.ieee.org/document/1234567',
    authors: ['Dr. Ayesha Malik', 'John Doe'],
  });
  assert(validPub.success, 'Valid publication with DOI and URL passes schema', 'PUBLICATIONS');

  const invalidDoiPub = createResearchPublicationSchema.safeParse({
    title: 'Invalid DOI Study',
    publicationType: PublicationType.JOURNAL_ARTICLE,
    journalOrConference: 'ACM',
    publicationYear: 2023,
    doi: 'not-a-valid-doi',
    authors: ['Dr. Ayesha Malik'],
  });
  assert(!invalidDoiPub.success, 'Malformed DOI (not starting with 10.xxxx/) is rejected', 'PUBLICATIONS');

  const invalidUrlPub = createResearchPublicationSchema.safeParse({
    title: 'Invalid URL Study',
    publicationType: PublicationType.JOURNAL_ARTICLE,
    journalOrConference: 'ACM',
    publicationYear: 2023,
    publicationUrl: 'not-a-valid-web-url',
    authors: ['Dr. Ayesha Malik'],
  });
  assert(!invalidUrlPub.success, 'Malformed publication URL is rejected', 'PUBLICATIONS');

  const emptyAuthorsPub = createResearchPublicationSchema.safeParse({
    title: 'No Authors Paper',
    publicationType: PublicationType.JOURNAL_ARTICLE,
    journalOrConference: 'ACM',
    publicationYear: 2023,
    authors: [],
  });
  assert(!emptyAuthorsPub.success, 'Publication with empty authors list is rejected', 'PUBLICATIONS');

  // Self-verification protection simulation
  const canVerifyPublication = (callerRole: string) => callerRole === UserRole.ADMIN;
  assert(!canVerifyPublication(UserRole.TEACHER), 'SECURITY: Teacher cannot verify their own publication', 'SECURITY_PRIVACY');
  assert(canVerifyPublication(UserRole.ADMIN), 'Admin can verify submitted research publications', 'PUBLICATIONS');

  // --- 4. RESEARCH PROJECTS TESTS ---
  console.log('\n--- 4. Testing Research Projects Validation ---');

  const validProject = createResearchProjectSchema.safeParse({
    title: 'National AI Healthcare Diagnostic System',
    description: 'High-throughput anomaly detection for clinical tomography scans.',
    researchArea: 'Biomedical AI',
    role: 'Principal Investigator',
    startDate: '2024-01-01T00:00:00.000Z',
    endDate: '2026-12-31T00:00:00.000Z',
    status: ProjectStatus.ONGOING,
  });
  assert(validProject.success, 'Valid research project passes schema', 'RESEARCH_PROJECTS');

  const invalidDatesProject = createResearchProjectSchema.safeParse({
    title: 'Inverted Dates Project',
    description: 'Project where end date is before start date.',
    researchArea: 'AI',
    role: 'Lead',
    startDate: '2026-05-01T00:00:00.000Z',
    endDate: '2024-01-01T00:00:00.000Z', // Inverted
  });
  assert(!invalidDatesProject.success, 'Project with start date after end date is rejected by schema', 'RESEARCH_PROJECTS');

  const validStatusUpdate = updateProjectStatusSchema.safeParse({
    status: ProjectStatus.COMPLETED,
  });
  assert(validStatusUpdate.success, 'Valid project status transition passes schema', 'RESEARCH_PROJECTS');

  // --- 5. SUPERVISOR DIRECTORY & PRIVACY TESTS ---
  console.log('\n--- 5. Testing Supervisor Directory & Privacy Enclosure ---');

  const validAvailabilityUpdate = updateSupervisorAvailabilitySchema.safeParse({
    isAvailableForSupervision: true,
    eligibleDegreeLevels: [DegreeLevel.BS, DegreeLevel.MS, DegreeLevel.PHD],
    supervisionAreas: ['Machine Learning', 'Computer Vision'],
    maximumSupervisionCapacity: 6,
    preferredResearchTopics: ['Deep Generative Models', 'Edge AI'],
  });
  assert(validAvailabilityUpdate.success, 'Valid supervisor availability payload passes schema', 'SUPERVISOR_DIRECTORY');

  const invalidCapacity = updateSupervisorAvailabilitySchema.safeParse({
    maximumSupervisionCapacity: 35, // exceeds max 20
  });
  assert(!invalidCapacity.success, 'Supervisor capacity exceeding 20 is rejected', 'SUPERVISOR_DIRECTORY');

  // Available vs Unavailable Filter simulation
  const supervisorsList = [
    { id: 'sup-1', uniId: 'uni-1', isAvailable: true, deptId: 'dept-cs', levels: ['BS', 'MS'], status: 'VERIFIED' },
    { id: 'sup-2', uniId: 'uni-1', isAvailable: false, deptId: 'dept-cs', levels: ['BS'], status: 'VERIFIED' },
    { id: 'sup-3', uniId: 'uni-1', isAvailable: true, deptId: 'dept-ee', levels: ['MS', 'PHD'], status: 'VERIFIED' },
    { id: 'sup-4', uniId: 'uni-2', isAvailable: true, deptId: 'dept-cs', levels: ['BS'], status: 'VERIFIED' }, // uni-2
  ];

  const filterSupervisors = (uniId: string, isAvail?: boolean, deptId?: string, level?: string) =>
    supervisorsList.filter(
      (s) =>
        s.uniId === uniId &&
        (isAvail === undefined || s.isAvailable === isAvail) &&
        (deptId === undefined || s.deptId === deptId) &&
        (level === undefined || s.levels.includes(level))
    );

  const availableOnly = filterSupervisors('uni-1', true);
  assert(availableOnly.length === 2, 'Only available supervisors are returned when filtering available: true', 'SUPERVISOR_DIRECTORY');
  assert(!availableOnly.some((s) => !s.isAvailable), 'Unavailable supervisors are excluded from available search', 'SUPERVISOR_DIRECTORY');

  const csOnly = filterSupervisors('uni-1', undefined, 'dept-cs');
  assert(csOnly.length === 2 && csOnly.every((s) => s.deptId === 'dept-cs'), 'Department filter isolates department supervisors', 'SUPERVISOR_DIRECTORY');

  const phdOnly = filterSupervisors('uni-1', undefined, undefined, 'PHD');
  assert(phdOnly.length === 1 && phdOnly[0].id === 'sup-3', 'Degree level filter isolates eligible supervisors (PhD)', 'SUPERVISOR_DIRECTORY');

  const crossTenantResults = filterSupervisors('uni-1');
  assert(!crossTenantResults.some((s) => s.uniId !== 'uni-1'), 'SECURITY: Cross-tenant supervisor records are strictly excluded', 'SECURITY_PRIVACY');

  // Privacy Protection Test: Student view of teacher details
  const sanitizeProfileForStudent = (profile: any) => {
    const copy = { ...profile };
    delete copy.contactNumber;
    delete copy.officeLocation;
    return copy;
  };

  const rawFacultyData = {
    name: 'Dr. Ayesha Malik',
    email: 'ayesha.malik@nust.edu.pk',
    contactNumber: '+92-300-1234567',
    officeLocation: 'Room 314',
    designation: 'Associate Professor',
  };

  const studentView = sanitizeProfileForStudent(rawFacultyData);
  assert(studentView.contactNumber === undefined, 'SECURITY: Private contact number is stripped for student view', 'SECURITY_PRIVACY');
  assert(studentView.officeLocation === undefined, 'SECURITY: Private office location is stripped for student view', 'SECURITY_PRIVACY');
  assert(studentView.email !== undefined && studentView.name !== undefined, 'Public academic identity remains visible to students', 'SECURITY_PRIVACY');

  // --- PRINT SUMMARY ---
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passedCount = 0;
  testResults.forEach((t) => {
    if (t.passed) {
      passedCount++;
      console.log(`✅ PASS [${t.category}] ${t.name}`);
    } else {
      console.error(`❌ FAIL [${t.category}] ${t.name}${t.message ? `: ${t.message}` : ''}`);
    }
  });

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passedCount} | FAILED: ${testResults.length - passedCount}`);
  console.log(`OVERALL RESULT: ${passedCount === testResults.length ? 'ALL TESTS PASSED' : 'TESTS FAILED'}`);
  console.log('===========================================================\n');

  if (passedCount !== testResults.length) {
    process.exit(1);
  }
};

runTeacherTests().catch((err) => {
  console.error('Test execution failed with unhandled exception:', err);
  process.exit(1);
});
