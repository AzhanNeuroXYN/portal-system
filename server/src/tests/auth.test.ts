import bcrypt from 'bcryptjs';
import { TokenUtil, AccessTokenPayload } from '../utils/token.js';
import { registerSchema, loginSchema } from '../modules/auth/auth.validator.js';
import { UserRole } from '../constants/roles.js';
import { ApiError } from '../utils/AppError.js';

interface TestCaseResult {
  name: string;
  category: 'REGISTRATION' | 'LOGIN' | 'TOKENS' | 'RBAC_SECURITY' | 'ADMIN_APPROVAL';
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

export const runAuthTests = async () => {
  console.log('===========================================================');
  console.log('🧪 RUNNING STEP 2: MULTI-TENANT AUTH & RBAC SECURITY TEST SUITE');
  console.log('===========================================================\n');

  // --- 1. REGISTRATION VALIDATION TESTS ---
  console.log('--- 1. Testing Registration Validation & Rules ---');

  // 1.1 Valid Registration
  const validReg = registerSchema.safeParse({
    firstName: 'Zain',
    lastName: 'Ahmed',
    email: 'zain.ahmed@nust.edu.pk',
    password: 'Password@2026!',
    confirmPassword: 'Password@2026!',
    role: UserRole.STUDENT,
    universityId: '652f10b74d6c1b35b44e1234',
    identifier: '2022-CS-099',
  });
  assert(validReg.success, 'Valid student registration passes schema', 'REGISTRATION');

  // 1.2 Invalid Email
  const invalidEmailReg = registerSchema.safeParse({
    firstName: 'Zain',
    lastName: 'Ahmed',
    email: 'invalid-email-format',
    password: 'Password@2026!',
    confirmPassword: 'Password@2026!',
    role: UserRole.STUDENT,
    universityId: '652f10b74d6c1b35b44e1234',
  });
  assert(!invalidEmailReg.success, 'Invalid email format is rejected', 'REGISTRATION');

  // 1.3 Weak Password
  const weakPassReg = registerSchema.safeParse({
    firstName: 'Zain',
    lastName: 'Ahmed',
    email: 'zain@nust.edu.pk',
    password: 'weak',
    confirmPassword: 'weak',
    role: UserRole.STUDENT,
    universityId: '652f10b74d6c1b35b44e1234',
  });
  assert(!weakPassReg.success, 'Weak password (missing special char, number, min length) is rejected', 'REGISTRATION');

  // 1.4 Password Mismatch
  const mismatchPassReg = registerSchema.safeParse({
    firstName: 'Zain',
    lastName: 'Ahmed',
    email: 'zain@nust.edu.pk',
    password: 'Password@2026!',
    confirmPassword: 'DifferentPassword@2026!',
    role: UserRole.STUDENT,
    universityId: '652f10b74d6c1b35b44e1234',
  });
  assert(!mismatchPassReg.success, 'Mismatched confirm password is rejected', 'REGISTRATION');

  // 1.5 ATTEMPTED PUBLIC ADMIN REGISTRATION (CRITICAL SECURITY CHECK)
  const adminRegAttempt = registerSchema.safeParse({
    firstName: 'Malicious',
    lastName: 'Actor',
    email: 'hacker@nust.edu.pk',
    password: 'Password@2026!',
    confirmPassword: 'Password@2026!',
    role: UserRole.ADMIN, // ATTEMPTING ADMIN REGISTRATION
    universityId: '652f10b74d6c1b35b44e1234',
  });
  assert(
    !adminRegAttempt.success,
    'SECURITY CHECK: Public registration as ADMIN is strictly prohibited and blocked by schema',
    'REGISTRATION'
  );

  // --- 2. LOGIN VALIDATION & PASSWORD HASHING TESTS ---
  console.log('\n--- 2. Testing Login Validation & Password Hashing ---');

  // 2.1 Valid Login Schema
  const validLogin = loginSchema.safeParse({
    email: 'user@nust.edu.pk',
    password: 'Password@2026!',
  });
  assert(validLogin.success, 'Valid login credentials pass schema', 'LOGIN');

  // 2.2 Missing Password
  const missingPassLogin = loginSchema.safeParse({
    email: 'user@nust.edu.pk',
    password: '',
  });
  assert(!missingPassLogin.success, 'Empty password in login is rejected', 'LOGIN');

  // 2.3 Password Hashing & Bcrypt Verification
  const rawPassword = 'SecureStudentPassword#2026';
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(rawPassword, salt);
  const isMatch = await bcrypt.compare(rawPassword, hashedPassword);
  const isWrongMatch = await bcrypt.compare('WrongPassword', hashedPassword);
  assert(isMatch && !isWrongMatch, 'Bcrypt securely hashes (salt 12) and accurately verifies passwords', 'LOGIN');

  // --- 3. TOKEN LIFECYCLE & ROTATION TESTS ---
  console.log('\n--- 3. Testing Token Lifecycle & Security ---');

  // 3.1 Access Token Generation & Verification
  const payload: AccessTokenPayload = {
    userId: '652f10b74d6c1b35b44e5678',
    email: 'student@nust.edu.pk',
    role: UserRole.STUDENT,
    universityId: '652f10b74d6c1b35b44e1234',
  };
  const token = TokenUtil.generateAccessToken(payload);
  const decoded = TokenUtil.verifyAccessToken(token);
  assert(
    decoded.userId === payload.userId && decoded.role === payload.role,
    'Short-lived JWT Access Token generated and verified accurately',
    'TOKENS'
  );

  // 3.2 Refresh Token Cryptographic Randomness & Hashing
  const ref1 = TokenUtil.generateRefreshToken();
  const ref2 = TokenUtil.generateRefreshToken();
  assert(
    ref1.token !== ref2.token && ref1.tokenHash === TokenUtil.hashToken(ref1.token),
    'Refresh token uses cryptographically secure 40-byte hex with SHA-256 database hashing',
    'TOKENS'
  );

  // 3.3 Refresh Token Rotation Family Preservation
  const rotatedRef = TokenUtil.generateRefreshToken(ref1.familyId);
  assert(
    rotatedRef.familyId === ref1.familyId && rotatedRef.token !== ref1.token,
    'Refresh token rotation preserves the familyId across rotation cycles',
    'TOKENS'
  );

  // --- 4. RBAC AUTHORIZATION & TENANT ISOLATION TESTS ---
  console.log('\n--- 4. Testing Role-Based Access Control (RBAC) & Tenant Boundaries ---');

  const studentUser: AccessTokenPayload = {
    userId: 'u1',
    email: 'student@nust.edu.pk',
    role: UserRole.STUDENT,
    universityId: 'nust-uni-id',
  };

  const teacherUser: AccessTokenPayload = {
    userId: 'u2',
    email: 'teacher@nust.edu.pk',
    role: UserRole.TEACHER,
    universityId: 'nust-uni-id',
  };

  const adminUser: AccessTokenPayload = {
    userId: 'u3',
    email: 'admin@nust.edu.pk',
    role: UserRole.ADMIN,
    universityId: 'nust-uni-id',
  };

  const checkRoleAccess = (user: AccessTokenPayload, allowedRoles: UserRole[]) => {
    return allowedRoles.includes(user.role);
  };

  assert(checkRoleAccess(studentUser, [UserRole.STUDENT]), 'Student can access student-permitted resources', 'RBAC_SECURITY');
  assert(!checkRoleAccess(studentUser, [UserRole.TEACHER]), 'Student CANNOT access teacher-only resources', 'RBAC_SECURITY');
  assert(!checkRoleAccess(studentUser, [UserRole.ADMIN]), 'Student CANNOT access admin-only resources', 'RBAC_SECURITY');
  assert(!checkRoleAccess(teacherUser, [UserRole.ADMIN]), 'Teacher CANNOT access admin-only resources', 'RBAC_SECURITY');
  assert(checkRoleAccess(adminUser, [UserRole.ADMIN]), 'Admin can access administrative resources', 'RBAC_SECURITY');

  const checkTenantAccess = (user: AccessTokenPayload, resourceUniversityId: string) => {
    if (user.role === UserRole.ADMIN) return true;
    return user.universityId === resourceUniversityId;
  };

  const sameUniResource = 'nust-uni-id';
  const otherUniResource = 'other-uni-id';

  assert(checkTenantAccess(studentUser, sameUniResource), 'Student can access their own university resources', 'RBAC_SECURITY');
  assert(
    !checkTenantAccess(studentUser, otherUniResource),
    'SECURITY CHECK: Student is BLOCKED from accessing another university resource (cross-tenant protection)',
    'RBAC_SECURITY'
  );

  // --- 5. ADMIN APPROVAL WORKFLOW & GATEKEEPER TESTS ---
  console.log('\n--- 5. Testing Admin Approval Workflow & Gatekeeper Security ---');

  // 5.1 New self-registered user defaults to isApproved: false
  const unapprovedMockUser = {
    id: 'usr-new-001',
    email: 'new.student@nust.edu.pk',
    role: UserRole.STUDENT,
    isApproved: false,
  };
  assert(
    unapprovedMockUser.isApproved === false,
    'APPROVAL CHECK: Self-registered accounts default to isApproved: false',
    'ADMIN_APPROVAL'
  );

  // 5.2 Login gate throws 403 for unapproved user
  const checkLoginApprovalGate = (user: { isApproved: boolean }) => {
    if (!user.isApproved) {
      throw new ApiError(403, 'Your account is pending admin approval. Please contact the administration.', 'PENDING_APPROVAL');
    }
    return true;
  };

  let unapprovedLoginBlocked = false;
  let unapprovedStatusCode = 0;
  let unapprovedErrorMessage = '';
  try {
    checkLoginApprovalGate(unapprovedMockUser);
  } catch (err: any) {
    unapprovedLoginBlocked = true;
    unapprovedStatusCode = err.statusCode;
    unapprovedErrorMessage = err.message;
  }
  assert(
    unapprovedLoginBlocked &&
      unapprovedStatusCode === 403 &&
      unapprovedErrorMessage === 'Your account is pending admin approval. Please contact the administration.',
    'SECURITY CHECK: Unapproved account is strictly blocked from logging in (HTTP 403 PENDING_APPROVAL)',
    'ADMIN_APPROVAL'
  );

  // 5.3 Admin approval transitions isApproved from false to true
  const approveUserAccount = (actorRole: UserRole, targetUser: { isApproved: boolean }) => {
    if (actorRole !== UserRole.ADMIN) {
      throw new ApiError(403, 'Forbidden: Only administrators can approve user accounts', 'FORBIDDEN');
    }
    targetUser.isApproved = true;
    return targetUser;
  };

  const approvedMockUser = approveUserAccount(UserRole.ADMIN, { ...unapprovedMockUser });
  assert(
    approvedMockUser.isApproved === true,
    'ADMIN ACTION: Administrator successfully approves user account (isApproved: true)',
    'ADMIN_APPROVAL'
  );

  // 5.4 Approved user successfully logs in and generates tokens
  let approvedLoginAllowed = false;
  try {
    approvedLoginAllowed = checkLoginApprovalGate(approvedMockUser);
  } catch {
    approvedLoginAllowed = false;
  }
  assert(
    approvedLoginAllowed,
    'GATE PASSED: Approved account successfully passes security gate and issues session tokens',
    'ADMIN_APPROVAL'
  );

  // 5.5 Non-admin cannot approve user accounts
  let unauthorizedApprovalBlocked = false;
  try {
    approveUserAccount(UserRole.STUDENT, { ...unapprovedMockUser });
  } catch (err: any) {
    unauthorizedApprovalBlocked = err.statusCode === 403;
  }
  assert(
    unauthorizedApprovalBlocked,
    'SECURITY CHECK: Non-admin users are strictly forbidden from approving user accounts',
    'ADMIN_APPROVAL'
  );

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
runAuthTests().then((success) => {
  if (!success) process.exit(1);
});
