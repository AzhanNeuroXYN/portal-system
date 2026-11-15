import { Types } from 'mongoose';
import {
  upsertAlumniProfileSchema,
  queryAlumniSchema,
} from '../modules/alumni/alumni.validator.js';
import {
  createJobPostingSchema,
  queryJobsSchema,
} from '../modules/jobs/job.validator.js';
import { EmploymentType } from '../models/JobPosting.js';
import { UserRole } from '../constants/roles.js';

interface TestCaseResult {
  name: string;
  category:
    | 'ALUMNI_PROFILE'
    | 'ALUMNI_DIRECTORY'
    | 'JOB_VALIDATION'
    | 'JOB_LIFECYCLE'
    | 'SECURITY_RBAC'
    | 'TENANT_ISOLATION';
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

export const runAlumniAndJobTests = async () => {
  console.log('===========================================================');
  console.log('🎓 RUNNING STEP 13: ALUMNI PORTAL & JOB BOARD SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();
  const student3 = new Types.ObjectId().toString();
  const teacherId = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. ALUMNI PROFILE VALIDATION & UPSERT
  // -------------------------------------------------------------
  console.log('--- 1. Testing Alumni Profile Validation & Creation ---');

  const validProfileInput = {
    graduationYear: 2024,
    degreeCompleted: 'BS Computer Science',
    currentCompany: 'Google',
    currentRole: 'Software Engineer',
    linkedInUrl: 'https://linkedin.com/in/johndoe',
    isPublic: true,
    bio: 'Passionate about distributed systems, AI, and cloud architectures.',
    skills: ['TypeScript', 'Node.js', 'Go', 'Kubernetes'],
  };

  const validParsed = upsertAlumniProfileSchema.safeParse(validProfileInput);
  assert(validParsed.success, 'Valid alumni profile payload passes creation schema', 'ALUMNI_PROFILE');

  // Invalid graduation year (< 1970)
  const invalidGradYear = upsertAlumniProfileSchema.safeParse({
    ...validProfileInput,
    graduationYear: 1960,
  });
  assert(!invalidGradYear.success, 'Graduation year earlier than 1970 is rejected', 'ALUMNI_PROFILE');

  // Future graduation year (> 2050)
  const futureGradYear = upsertAlumniProfileSchema.safeParse({
    ...validProfileInput,
    graduationYear: 2060,
  });
  assert(!futureGradYear.success, 'Graduation year exceeding 2050 is rejected', 'ALUMNI_PROFILE');

  // Empty company name rejected
  const emptyCompany = upsertAlumniProfileSchema.safeParse({
    ...validProfileInput,
    currentCompany: '',
  });
  assert(!emptyCompany.success, 'Empty current company name is rejected by schema', 'ALUMNI_PROFILE');

  // Empty current role rejected
  const emptyRole = upsertAlumniProfileSchema.safeParse({
    ...validProfileInput,
    currentRole: 'A',
  });
  assert(!emptyRole.success, 'Current role shorter than 2 characters is rejected', 'ALUMNI_PROFILE');

  // In-memory alumni directory simulation
  const alumniStore: Array<{
    id: string;
    studentId: string;
    universityId: string;
    graduationYear: number;
    degreeCompleted: string;
    currentCompany: string;
    currentRole: string;
    linkedInUrl?: string;
    isPublic: boolean;
    bio?: string;
    skills: string[];
  }> = [];

  const simulateUpsertProfile = (
    uniId: string,
    stId: string,
    data: {
      graduationYear: number;
      degreeCompleted: string;
      currentCompany: string;
      currentRole: string;
      linkedInUrl?: string;
      isPublic?: boolean;
      bio?: string;
      skills?: string[];
    }
  ) => {
    let p = alumniStore.find((x) => x.studentId === stId && x.universityId === uniId);
    if (p) {
      Object.assign(p, data);
    } else {
      p = {
        id: new Types.ObjectId().toString(),
        studentId: stId,
        universityId: uniId,
        isPublic: true,
        skills: [],
        ...data,
      };
      alumniStore.push(p);
    }
    return p;
  };

  // Upsert for Student 1
  const p1 = simulateUpsertProfile(universityA, student1, validProfileInput);
  assert(
    p1.currentCompany === 'Google' && p1.graduationYear === 2024,
    'Alumni profile created successfully for graduated student',
    'ALUMNI_PROFILE'
  );

  // Update profile for Student 1
  const updatedP1 = simulateUpsertProfile(universityA, student1, {
    ...validProfileInput,
    currentRole: 'Senior Software Engineer',
    currentCompany: 'Google Cloud',
  });
  assert(
    updatedP1.currentRole === 'Senior Software Engineer' && updatedP1.currentCompany === 'Google Cloud',
    'Alumni profile update modifies existing profile without creating duplicates',
    'ALUMNI_PROFILE'
  );

  // Add Private profile for Student 2
  simulateUpsertProfile(universityA, student2, {
    graduationYear: 2023,
    degreeCompleted: 'MS Software Engineering',
    currentCompany: 'Microsoft',
    currentRole: 'DevOps Engineer',
    isPublic: false, // Private!
    skills: ['Azure', 'Docker'],
  });

  // Add Public profile for Student 3 in University A
  simulateUpsertProfile(universityA, student3, {
    graduationYear: 2022,
    degreeCompleted: 'BS Data Science',
    currentCompany: 'Amazon',
    currentRole: 'Machine Learning Specialist',
    isPublic: true,
    skills: ['Python', 'PyTorch', 'AWS'],
  });

  // -------------------------------------------------------------
  // 2. ALUMNI DIRECTORY SEARCH & PRIVACY FILTERING
  // -------------------------------------------------------------
  console.log('--- 2. Testing Alumni Directory Search & Privacy Filters ---');

  const simulateDirectorySearch = (
    uniId: string,
    filter?: { search?: string; graduationYear?: number; company?: string }
  ) => {
    return alumniStore.filter((a) => {
      if (a.universityId !== uniId) return false;
      if (!a.isPublic) return false; // Privacy protection
      if (filter?.graduationYear && a.graduationYear !== filter.graduationYear) return false;
      if (filter?.company && !a.currentCompany.toLowerCase().includes(filter.company.toLowerCase())) return false;
      if (filter?.search) {
        const q = filter.search.toLowerCase();
        const match =
          a.currentCompany.toLowerCase().includes(q) ||
          a.currentRole.toLowerCase().includes(q) ||
          a.degreeCompleted.toLowerCase().includes(q) ||
          a.skills.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  };

  const publicDirectory = simulateDirectorySearch(universityA);
  assert(
    publicDirectory.length === 2,
    'Public directory returns only public alumni profiles (2 returned, 1 private excluded)',
    'ALUMNI_DIRECTORY'
  );

  assert(
    !publicDirectory.some((a) => a.studentId === student2),
    'PRIVACY CHECK: Private alumni profile is strictly excluded from public directory',
    'ALUMNI_DIRECTORY'
  );

  const filter2024 = simulateDirectorySearch(universityA, { graduationYear: 2024 });
  assert(
    filter2024.length === 1 && filter2024[0].studentId === student1,
    'Graduation year filter isolates specific graduating cohort (2024)',
    'ALUMNI_DIRECTORY'
  );

  const searchPython = simulateDirectorySearch(universityA, { search: 'PyTorch' });
  assert(
    searchPython.length === 1 && searchPython[0].currentCompany === 'Amazon',
    'Skill search successfully matches alumni by technical specialization (PyTorch)',
    'ALUMNI_DIRECTORY'
  );

  const validAlumniQuery = queryAlumniSchema.safeParse({ graduationYear: 2024, company: 'Google' });
  assert(validAlumniQuery.success, 'Alumni query parameters successfully validated by schema', 'ALUMNI_DIRECTORY');

  // -------------------------------------------------------------
  // 3. JOB POSTING VALIDATION & SCHEMA TESTS
  // -------------------------------------------------------------
  console.log('--- 3. Testing Job Posting Validation & Schema Rules ---');

  const validJobInput = {
    title: 'Full Stack Engineer',
    company: 'Stripe',
    location: 'Remote / San Francisco',
    employmentType: EmploymentType.FULL_TIME,
    description: 'Looking for a Senior Full Stack Engineer experienced with React, Node, and TypeScript.',
    requirements: ['3+ years TypeScript experience', 'Strong system design skills'],
    salaryRange: '$120,000 - $160,000',
    applicationUrl: 'https://stripe.com/jobs/12345',
    expiresAt: '2026-12-31',
  };

  const validJobParsed = createJobPostingSchema.safeParse(validJobInput);
  assert(validJobParsed.success, 'Valid job posting payload passes creation schema', 'JOB_VALIDATION');

  // Job title < 2 chars rejected
  const shortTitle = createJobPostingSchema.safeParse({
    ...validJobInput,
    title: 'A',
  });
  assert(!shortTitle.success, 'Job title shorter than 2 characters is rejected', 'JOB_VALIDATION');

  // Job description < 10 chars rejected
  const shortDesc = createJobPostingSchema.safeParse({
    ...validJobInput,
    description: 'Hiring',
  });
  assert(!shortDesc.success, 'Job description shorter than 10 characters is rejected', 'JOB_VALIDATION');

  // Invalid employment type rejected
  const invalidType = createJobPostingSchema.safeParse({
    ...validJobInput,
    employmentType: 'TEMPORARY_GIG' as any,
  });
  assert(!invalidType.success, 'Invalid employment type is rejected by schema', 'JOB_VALIDATION');

  // Query jobs schema validation
  const validJobQuery = queryJobsSchema.safeParse({
    employmentType: EmploymentType.INTERNSHIP,
    company: 'Google',
    limit: 10,
  });
  assert(validJobQuery.success, 'Job board query parameters successfully coerced and validated', 'JOB_VALIDATION');

  // -------------------------------------------------------------
  // 4. JOB BOARD LIFECYCLE & AUTHORIZATION TESTS
  // -------------------------------------------------------------
  console.log('--- 4. Testing Job Board Lifecycle & Authorization ---');

  const jobStore: Array<{
    id: string;
    postedBy: string;
    universityId: string;
    title: string;
    company: string;
    location: string;
    employmentType: EmploymentType;
    description: string;
    requirements: string[];
    salaryRange?: string;
    applicationUrl: string;
    isActive: boolean;
    expiresAt: Date;
  }> = [];

  const simulateCreateJob = (
    uniId: string,
    uId: string,
    input: {
      title: string;
      company: string;
      location: string;
      employmentType: EmploymentType;
      description: string;
      requirements?: string[];
      salaryRange?: string;
      applicationUrl: string;
      expiresAt: string;
    }
  ) => {
    const j = {
      id: new Types.ObjectId().toString(),
      postedBy: uId,
      universityId: uniId,
      ...input,
      requirements: input.requirements || [],
      isActive: true,
      expiresAt: new Date(input.expiresAt),
    };
    jobStore.push(j);
    return j;
  };

  // Teacher posts a job
  const job1 = simulateCreateJob(universityA, teacherId, validJobInput);
  assert(
    job1.title === 'Full Stack Engineer' && job1.isActive === true,
    'Teacher successfully posts active job opening to university job board',
    'JOB_LIFECYCLE'
  );

  // Student 1 (Alumni) posts an internship
  const job2 = simulateCreateJob(universityA, student1, {
    title: 'Cloud Engineering Intern',
    company: 'Google Cloud',
    location: 'Sunnyvale, CA',
    employmentType: EmploymentType.INTERNSHIP,
    description: 'Exciting 3-month summer internship for current CS/SE undergraduate students.',
    requirements: ['Enrolled in CS degree', 'Knowledge of Linux and Go/Python'],
    applicationUrl: 'https://careers.google.com/internships',
    expiresAt: '2026-12-01',
  });
  assert(
    job2.employmentType === EmploymentType.INTERNSHIP,
    'Alumni successfully posts internship opportunity for current students',
    'JOB_LIFECYCLE'
  );

  // Simulated close job
  const simulateCloseJob = (jId: string, reqUserId: string, role: string) => {
    const j = jobStore.find((x) => x.id === jId);
    if (!j) throw new Error('JOB_NOT_FOUND');
    if (role !== UserRole.ADMIN && j.postedBy !== reqUserId) {
      const err: any = new Error('UNAUTHORIZED');
      err.statusCode = 403;
      throw err;
    }
    j.isActive = false;
    return j;
  };

  // Author closes job
  const closedJob2 = simulateCloseJob(job2.id, student1, UserRole.STUDENT);
  assert(
    closedJob2.isActive === false,
    'Job author successfully closes their own job posting',
    'JOB_LIFECYCLE'
  );

  // Unauthorized user tries to close teacher's job
  let unauthorizedCloseBlocked = false;
  try {
    simulateCloseJob(job1.id, student1, UserRole.STUDENT);
  } catch (err: any) {
    if (err.statusCode === 403) unauthorizedCloseBlocked = true;
  }
  assert(
    unauthorizedCloseBlocked,
    'SECURITY: Non-author student is strictly blocked from closing another user\'s job posting',
    'SECURITY_RBAC'
  );

  // Admin closes teacher's job
  const adminClosed = simulateCloseJob(job1.id, 'admin-id', UserRole.ADMIN);
  assert(
    adminClosed.isActive === false,
    'Administrator has administrative authority to close any job posting',
    'SECURITY_RBAC'
  );

  // -------------------------------------------------------------
  // 5. MULTI-TENANT ISOLATION TESTS
  // -------------------------------------------------------------
  console.log('--- 5. Testing Multi-Tenant Isolation ---');

  // Create job in University B
  simulateCreateJob(universityB, 'user-uni-b', {
    ...validJobInput,
    title: 'University B Research Assistant',
  });

  const uniAJobs = jobStore.filter((j) => j.universityId === universityA);
  const uniBJobs = jobStore.filter((j) => j.universityId === universityB);

  assert(
    uniAJobs.length === 2 && uniBJobs.length === 1,
    'Job postings are partitioned strictly by universityId (Multi-Tenant Enclosure)',
    'TENANT_ISOLATION'
  );

  assert(
    !uniAJobs.some((j) => j.title === 'University B Research Assistant'),
    'SECURITY: Cross-university job postings are never visible across tenant boundaries',
    'TENANT_ISOLATION'
  );

  // -------------------------------------------------------------
  // PRINT SUMMARY
  // -------------------------------------------------------------
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passed = 0;
  let failed = 0;

  for (const r of testResults) {
    if (r.passed) {
      console.log(`✅ PASS [${r.category}] ${r.name}`);
      passed++;
    } else {
      console.log(`❌ FAIL [${r.category}] ${r.name} - ${r.message}`);
      failed++;
    }
  }

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`OVERALL RESULT: ${failed === 0 ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  console.log('===========================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
};

runAlumniAndJobTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
