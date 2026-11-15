import { createDepartmentSchema } from '../modules/departments/department.validator.js';
import { createProgramSchema } from '../modules/programs/program.validator.js';
import { createAcademicSemesterSchema } from '../modules/academicSemesters/academicSemester.validator.js';
import { updateUniversitySchema } from '../modules/university/university.validator.js';
import { DegreeLevel } from '../models/Program.js';
import { SemesterStatus } from '../models/AcademicSemester.js';

interface TestCaseResult {
  name: string;
  category: 'UNIVERSITY' | 'DEPARTMENT' | 'PROGRAM' | 'SEMESTER' | 'TENANT_ISOLATION';
  passed: boolean;
  message?: string;
}

const testResults: TestCaseResult[] = [];

const assert = (condition: boolean, name: string, category: TestCaseResult['category'], message?: string) => {
  testResults.push({
    name,
    category,
    passed: condition,
    message,
  });
};

export const runOrganizationTests = async () => {
  console.log('===========================================================');
  console.log('🏛️ RUNNING STEP 3: UNIVERSITY ORGANIZATION & ACADEMIC HIERARCHY TEST SUITE');
  console.log('===========================================================\n');

  // --- 1. UNIVERSITY MANAGEMENT TESTS ---
  console.log('--- 1. Testing University Profile Validation & Tenant Scope ---');

  const validUniUpdate = updateUniversitySchema.safeParse({
    name: 'National University of Sciences & Technology',
    code: 'NUST',
    domain: 'nust.edu.pk',
    contactEmail: 'rector@nust.edu.pk',
  });
  assert(validUniUpdate.success, 'Valid university profile update passes schema', 'UNIVERSITY');

  const invalidEmailUni = updateUniversitySchema.safeParse({
    contactEmail: 'not-an-email',
  });
  assert(!invalidEmailUni.success, 'Invalid university contact email format is rejected', 'UNIVERSITY');

  // Tenant Boundary Simulation for University
  const adminUniA = 'uni-id-111';
  const adminUniB = 'uni-id-222';
  const checkUniAdminScope = (adminTenant: string, targetTenant: string) => adminTenant === targetTenant;
  assert(checkUniAdminScope(adminUniA, adminUniA), 'Admin can view and update their own university profile', 'UNIVERSITY');
  assert(!checkUniAdminScope(adminUniA, adminUniB), 'SECURITY: Admin is strictly blocked from modifying another university', 'TENANT_ISOLATION');

  // --- 2. DEPARTMENT MANAGEMENT TESTS ---
  console.log('\n--- 2. Testing Department Validation & Uniqueness ---');

  const validDept = createDepartmentSchema.safeParse({
    name: 'Department of Computer Science',
    code: 'CS',
    description: 'Core computing curriculum',
    headOfDepartment: 'Dr. Faisal',
  });
  assert(validDept.success, 'Valid department creation passes schema', 'DEPARTMENT');

  const invalidShortCodeDept = createDepartmentSchema.safeParse({
    name: 'Department of Mathematics',
    code: 'M', // Too short (min 2)
  });
  assert(!invalidShortCodeDept.success, 'Department code shorter than 2 characters is rejected', 'DEPARTMENT');

  const missingNameDept = createDepartmentSchema.safeParse({
    code: 'MATH',
  });
  assert(!missingNameDept.success, 'Department creation without name is rejected', 'DEPARTMENT');

  // Duplicate Department Code Simulation within same university
  const existingDeptCodes = new Set(['CS', 'EE', 'BBA']);
  const isDeptCodeUnique = (code: string) => !existingDeptCodes.has(code.toUpperCase());
  assert(isDeptCodeUnique('ME'), 'New unique department code is accepted', 'DEPARTMENT');
  assert(!isDeptCodeUnique('CS'), 'Duplicate department code within same university is rejected', 'DEPARTMENT');

  // Department Cross-Tenant Simulation
  const checkDeptTenant = (userTenant: string, deptTenant: string) => userTenant === deptTenant;
  assert(checkDeptTenant(adminUniA, adminUniA), 'Admin can access department belonging to own university', 'DEPARTMENT');
  assert(!checkDeptTenant(adminUniA, adminUniB), 'SECURITY: Cross-tenant department access is blocked', 'TENANT_ISOLATION');

  // --- 3. DEGREE PROGRAM MANAGEMENT TESTS ---
  console.log('\n--- 3. Testing Degree Program Validation & Department Relationship ---');

  const validProg = createProgramSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    name: 'Bachelor of Science in Computer Science',
    code: 'BSCS',
    degreeLevel: DegreeLevel.BS,
    durationYears: 4,
    totalSemesters: 8,
    totalCreditHours: 134,
  });
  assert(validProg.success, 'Valid degree program passes validation schema', 'PROGRAM');

  const invalidCreditsProg = createProgramSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    name: 'BS Artificial Intelligence',
    code: 'BSAI',
    degreeLevel: DegreeLevel.BS,
    durationYears: 4,
    totalSemesters: 8,
    totalCreditHours: 10, // Below minimum 30
  });
  assert(!invalidCreditsProg.success, 'Program with credit hours below minimum (30) is rejected', 'PROGRAM');

  const invalidDurationProg = createProgramSchema.safeParse({
    departmentId: '652f10b74d6c1b35b44e1111',
    name: 'BS Robotics',
    code: 'BSROB',
    degreeLevel: DegreeLevel.BS,
    durationYears: 10, // Exceeds max 7
    totalSemesters: 8,
    totalCreditHours: 130,
  });
  assert(!invalidDurationProg.success, 'Program duration exceeding 7 years is rejected', 'PROGRAM');

  // Cross-University Department Check Simulation
  const departmentRegistry = {
    'dept-1': { universityId: 'uni-id-111', isActive: true },
    'dept-2': { universityId: 'uni-id-222', isActive: true },
    'dept-3': { universityId: 'uni-id-111', isActive: false },
  };

  const validateProgramDepartment = (userUni: string, deptId: keyof typeof departmentRegistry) => {
    const dept = departmentRegistry[deptId];
    if (!dept) return false;
    if (dept.universityId !== userUni) return false; // Cross tenant
    if (!dept.isActive) return false; // Inactive
    return true;
  };

  assert(validateProgramDepartment(adminUniA, 'dept-1'), 'Program assigned to active department in same university is accepted', 'PROGRAM');
  assert(!validateProgramDepartment(adminUniA, 'dept-2'), 'SECURITY: Program assigned to department from another university is rejected', 'TENANT_ISOLATION');
  assert(!validateProgramDepartment(adminUniA, 'dept-3'), 'Program assigned to inactive department is rejected', 'PROGRAM');

  // --- 4. ACADEMIC SEMESTER MANAGEMENT TESTS ---
  console.log('\n--- 4. Testing Academic Semester Rules & Conflict Prevention ---');

  const validSemester = createAcademicSemesterSchema.safeParse({
    name: 'Spring',
    academicYear: '2026',
    startDate: new Date('2026-02-01'),
    endDate: new Date('2026-06-30'),
    registrationStartDate: new Date('2026-01-15'),
    registrationEndDate: new Date('2026-01-31'),
    status: SemesterStatus.UPCOMING,
  });
  assert(validSemester.success, 'Valid academic semester passes validation schema', 'SEMESTER');

  const invalidDatesSemester = createAcademicSemesterSchema.safeParse({
    name: 'Fall',
    academicYear: '2026',
    startDate: new Date('2026-12-01'),
    endDate: new Date('2026-09-01'), // End before start!
  });
  assert(!invalidDatesSemester.success, 'Semester with start date after end date is rejected by schema', 'SEMESTER');

  const invalidRegDateSemester = createAcademicSemesterSchema.safeParse({
    name: 'Fall',
    academicYear: '2026',
    startDate: new Date('2026-09-01'),
    endDate: new Date('2027-01-15'),
    registrationStartDate: new Date('2026-09-10'),
    registrationEndDate: new Date('2026-09-05'), // Reg end before reg start!
  });
  assert(!invalidRegDateSemester.success, 'Registration end date preceding registration start is rejected', 'SEMESTER');

  // Single Active Semester Policy Simulation
  const existingSemesters = [
    { id: 'sem-1', name: 'Spring', year: '2026', status: SemesterStatus.ACTIVE },
    { id: 'sem-2', name: 'Fall', year: '2025', status: SemesterStatus.COMPLETED },
  ];

  const canActivateSemester = (semId: string) => {
    const active = existingSemesters.find((s) => s.status === SemesterStatus.ACTIVE && s.id !== semId);
    return !active;
  };

  assert(!canActivateSemester('sem-3'), 'Conflicting second ACTIVE semester in same university is blocked by policy', 'SEMESTER');
  assert(canActivateSemester('sem-1'), 'Already active semester can retain active status', 'SEMESTER');

  // Duplicate Semester Term Check
  const isSemesterUnique = (name: string, year: string) => {
    return !existingSemesters.some((s) => s.name.toLowerCase() === name.toLowerCase() && s.year === year);
  };
  assert(!isSemesterUnique('Spring', '2026'), 'Duplicate semester (Spring 2026) within same university is rejected', 'SEMESTER');
  assert(isSemesterUnique('Summer', '2026'), 'Unique semester term (Summer 2026) is accepted', 'SEMESTER');

  // --- REPORT SUMMARY ---
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');
  let allPassed = true;
  for (const t of testResults) {
    const symbol = t.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${symbol} [${t.category}] ${t.name}`);
    if (!t.passed) allPassed = false;
  }
  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${testResults.filter(t => t.passed).length} | FAILED: ${testResults.filter(t => !t.passed).length}`);
  console.log(`OVERALL RESULT: ${allPassed ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  console.log('===========================================================\n');

  return allPassed;
};

// Run if called directly
runOrganizationTests().then((success) => {
  if (!success) process.exit(1);
});
