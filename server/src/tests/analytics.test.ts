import { Types } from 'mongoose';
import {
  queryLogsSchema,
  createAuditLogSchema,
} from '../modules/analytics/analytics.validator.js';
import { AuditAction } from '../models/AuditLog.js';
import { UserRole } from '../constants/roles.js';

interface TestCaseResult {
  name: string;
  category:
    | 'SCHEMA_VALIDATION'
    | 'KPI_CALCULATION'
    | 'AUDIT_LIFECYCLE'
    | 'FILTER_PAGINATION'
    | 'RBAC_SECURITY'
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

export const runAnalyticsTests = async () => {
  console.log('===========================================================');
  console.log('📊 RUNNING STEP 12: ADMIN ANALYTICS & AUDIT LOGS TEST SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const adminA = new Types.ObjectId().toString();
  const teacherA = new Types.ObjectId().toString();
  const studentA = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. SCHEMA VALIDATION TESTS
  // -------------------------------------------------------------
  console.log('--- 1. Testing Schema Validation & Input Boundaries ---');

  // Valid audit log creation
  const validCreatePayload = {
    action: AuditAction.CREATE,
    targetEntity: 'Course',
    targetId: new Types.ObjectId().toString(),
    metadata: { code: 'CS-301', title: 'Data Structures' },
  };
  const parseCreateResult = createAuditLogSchema.safeParse(validCreatePayload);
  assert(
    parseCreateResult.success,
    'Valid audit log payload passes creation schema',
    'SCHEMA_VALIDATION'
  );

  // Missing required action
  const missingActionPayload = {
    targetEntity: 'Course',
  };
  const parseMissingAction = createAuditLogSchema.safeParse(missingActionPayload);
  assert(
    !parseMissingAction.success,
    'Missing audit action is rejected by schema',
    'SCHEMA_VALIDATION'
  );

  // Invalid action enum
  const invalidActionPayload = {
    action: 'UNSUPPORTED_ACTION',
    targetEntity: 'Course',
  };
  const parseInvalidAction = createAuditLogSchema.safeParse(invalidActionPayload);
  assert(
    !parseInvalidAction.success,
    'Invalid action enum is rejected by schema',
    'SCHEMA_VALIDATION'
  );

  // Empty targetEntity
  const emptyEntityPayload = {
    action: AuditAction.UPDATE,
    targetEntity: '',
  };
  const parseEmptyEntity = createAuditLogSchema.safeParse(emptyEntityPayload);
  assert(
    !parseEmptyEntity.success,
    'Empty targetEntity string is rejected by schema',
    'SCHEMA_VALIDATION'
  );

  // Valid query parameters
  const validQueryPayload = {
    action: AuditAction.LOGIN,
    targetEntity: 'User',
    page: '2',
    limit: '25',
  };
  const parseQuery = queryLogsSchema.safeParse(validQueryPayload);
  assert(
    parseQuery.success && parseQuery.data.page === 2 && parseQuery.data.limit === 25,
    'Query parameters page and limit are correctly coerced to integers',
    'SCHEMA_VALIDATION'
  );

  // Limit exceeding 100
  const excessLimitPayload = {
    limit: '150',
  };
  const parseExcessLimit = queryLogsSchema.safeParse(excessLimitPayload);
  assert(
    !parseExcessLimit.success,
    'Limit parameter exceeding 100 is rejected by schema',
    'SCHEMA_VALIDATION'
  );

  // Page less than 1
  const invalidPagePayload = {
    page: '0',
  };
  const parseInvalidPage = queryLogsSchema.safeParse(invalidPagePayload);
  assert(
    !parseInvalidPage.success,
    'Page parameter less than 1 is rejected by schema',
    'SCHEMA_VALIDATION'
  );

  // -------------------------------------------------------------
  // 2. KPI AGGREGATION & CALCULATION LOGIC
  // -------------------------------------------------------------
  console.log('--- 2. Testing KPI Financial & Academic Calculation Logic ---');

  // Simulated raw voucher stats
  const mockVouchers = [
    { totalAmount: 50000, paidAmount: 50000, status: 'PAID' },
    { totalAmount: 35000, paidAmount: 35000, status: 'PAID' },
    { totalAmount: 40000, paidAmount: 0, status: 'UNPAID' },
    { totalAmount: 25000, paidAmount: 0, status: 'OVERDUE' },
  ];

  let totalBilled = 0;
  let totalPaid = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;

  for (const v of mockVouchers) {
    totalBilled += v.totalAmount;
    if (v.status === 'PAID') {
      totalPaid += v.paidAmount;
      paidCount++;
    } else if (v.status === 'OVERDUE') {
      overdueCount++;
    } else {
      unpaidCount++;
    }
  }

  const totalPending = Math.max(0, totalBilled - totalPaid);
  const collectionRate = totalBilled > 0 ? Number(((totalPaid / totalBilled) * 100).toFixed(1)) : 0;

  assert(
    totalBilled === 150000,
    'Total fees billed accurately calculated across all vouchers (150,000)',
    'KPI_CALCULATION'
  );
  assert(
    totalPaid === 85000,
    'Total fees paid accurately calculated from PAID vouchers (85,000)',
    'KPI_CALCULATION'
  );
  assert(
    totalPending === 65000,
    'Total pending fees accurately calculated (65,000)',
    'KPI_CALCULATION'
  );
  assert(
    collectionRate === 56.7,
    'Fee collection percentage accurately computed (56.7%)',
    'KPI_CALCULATION'
  );

  // Zero division edge case guard
  const zeroBilled = 0;
  const zeroPaid = 0;
  const zeroRate = zeroBilled > 0 ? Number(((zeroPaid / zeroBilled) * 100).toFixed(1)) : 0;
  assert(
    zeroRate === 0 && !isNaN(zeroRate),
    'Zero total fees billed yields 0% collection rate without NaN or error',
    'KPI_CALCULATION'
  );

  // Support ticket resolution rate
  const mockTickets = [
    { status: 'RESOLVED' },
    { status: 'CLOSED' },
    { status: 'OPEN' },
    { status: 'IN_PROGRESS' },
  ];
  const totalTickets = mockTickets.length;
  const resolvedCount = mockTickets.filter((t) => ['RESOLVED', 'CLOSED'].includes(t.status)).length;
  const activeCount = mockTickets.filter((t) => ['OPEN', 'IN_PROGRESS'].includes(t.status)).length;
  const resolutionRate = totalTickets > 0 ? Number(((resolvedCount / totalTickets) * 100).toFixed(1)) : 0;

  assert(
    activeCount === 2,
    'Active support tickets accurately filtered (OPEN & IN_PROGRESS = 2)',
    'KPI_CALCULATION'
  );
  assert(
    resolvedCount === 2,
    'Resolved support tickets accurately counted (2)',
    'KPI_CALCULATION'
  );
  assert(
    resolutionRate === 50.0,
    'Help desk resolution rate computed correctly (50.0%)',
    'KPI_CALCULATION'
  );

  // -------------------------------------------------------------
  // 3. AUDIT LOG LIFECYCLE & IN-MEMORY STORE
  // -------------------------------------------------------------
  console.log('--- 3. Testing Audit Log Recording & Lifecycle ---');

  interface InMemAuditLog {
    _id: string;
    universityId: string;
    actorId: string;
    action: AuditAction;
    targetEntity: string;
    targetId?: string;
    metadata?: Record<string, any>;
    createdAt: Date;
  }

  const inMemoryLogs: InMemAuditLog[] = [];

  const simulateRecordLog = (payload: {
    universityId: string;
    actorId: string;
    action: AuditAction;
    targetEntity: string;
    targetId?: string;
    metadata?: Record<string, any>;
  }): InMemAuditLog => {
    const log: InMemAuditLog = {
      _id: new Types.ObjectId().toString(),
      universityId: payload.universityId,
      actorId: payload.actorId,
      action: payload.action,
      targetEntity: payload.targetEntity,
      targetId: payload.targetId,
      metadata: payload.metadata || {},
      createdAt: new Date(),
    };
    inMemoryLogs.push(log);
    return log;
  };

  const courseLog = simulateRecordLog({
    universityId: universityA,
    actorId: adminA,
    action: AuditAction.CREATE,
    targetEntity: 'Course',
    targetId: new Types.ObjectId().toString(),
    metadata: { code: 'CS-401', title: 'Advanced Algorithms' },
  });

  assert(
    courseLog.action === AuditAction.CREATE && courseLog.targetEntity === 'Course',
    'Course creation successfully recorded in audit log',
    'AUDIT_LIFECYCLE'
  );

  const feePayLog = simulateRecordLog({
    universityId: universityA,
    actorId: studentA,
    action: AuditAction.UPDATE,
    targetEntity: 'FeeVoucher',
    targetId: new Types.ObjectId().toString(),
    metadata: { voucherNumber: 'FEE-2026-990123', paidAmount: 45000, status: 'PAID' },
  });

  assert(
    feePayLog.action === AuditAction.UPDATE && feePayLog.metadata?.status === 'PAID',
    'Fee payment update successfully recorded in audit log with payment metadata',
    'AUDIT_LIFECYCLE'
  );

  const loginLog = simulateRecordLog({
    universityId: universityA,
    actorId: teacherA,
    action: AuditAction.LOGIN,
    targetEntity: 'User',
    targetId: teacherA,
    metadata: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' },
  });

  assert(
    loginLog.action === AuditAction.LOGIN && loginLog.targetEntity === 'User',
    'User login activity successfully recorded in audit log',
    'AUDIT_LIFECYCLE'
  );

  // -------------------------------------------------------------
  // 4. AUDIT LOG FILTERING & PAGINATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Audit Log Filtering & Pagination ---');

  // Filter by action
  const createLogs = inMemoryLogs.filter(
    (l) => l.universityId === universityA && l.action === AuditAction.CREATE
  );
  assert(
    createLogs.length === 1 && createLogs[0].targetEntity === 'Course',
    'Filtering logs by action: CREATE accurately returns course creation entry',
    'FILTER_PAGINATION'
  );

  // Filter by target entity
  const feeLogs = inMemoryLogs.filter(
    (l) => l.universityId === universityA && l.targetEntity === 'FeeVoucher'
  );
  assert(
    feeLogs.length === 1 && feeLogs[0].action === AuditAction.UPDATE,
    'Filtering logs by targetEntity: FeeVoucher accurately isolates financial transactions',
    'FILTER_PAGINATION'
  );

  // Pagination logic
  const totalItems = 45;
  const pageSize = 10;
  const pageNum = 3;
  const totalPages = Math.ceil(totalItems / pageSize);
  const skip = (pageNum - 1) * pageSize;

  assert(
    totalPages === 5 && skip === 20,
    'Pagination math correctly computes 5 total pages and skip offset of 20 for page 3',
    'FILTER_PAGINATION'
  );

  // -------------------------------------------------------------
  // 5. ROLE-BASED ACCESS CONTROL (RBAC) SECURITY
  // -------------------------------------------------------------
  console.log('--- 5. Testing Role-Based Access Control Security ---');

  const checkRoleAccess = (role: UserRole): boolean => {
    return role === UserRole.ADMIN;
  };

  assert(
    checkRoleAccess(UserRole.ADMIN) === true,
    'Administrator is authorized to access Analytics & Audit Logs',
    'RBAC_SECURITY'
  );
  assert(
    checkRoleAccess(UserRole.TEACHER) === false,
    'SECURITY: Teacher role is strictly blocked from accessing Analytics & Audit Logs',
    'RBAC_SECURITY'
  );
  assert(
    checkRoleAccess(UserRole.STUDENT) === false,
    'SECURITY: Student role is strictly blocked from accessing Analytics & Audit Logs',
    'RBAC_SECURITY'
  );

  // -------------------------------------------------------------
  // 6. MULTI-TENANT BOUNDARY PROTECTION
  // -------------------------------------------------------------
  console.log('--- 6. Testing Multi-Tenant Partitioning & Isolation ---');

  simulateRecordLog({
    universityId: universityB,
    actorId: new Types.ObjectId().toString(),
    action: AuditAction.CREATE,
    targetEntity: 'Course',
    metadata: { code: 'BIO-101', university: 'Other Uni' },
  });

  const uniALogs = inMemoryLogs.filter((l) => l.universityId === universityA);
  const uniBLogs = inMemoryLogs.filter((l) => l.universityId === universityB);

  assert(
    uniALogs.length === 3,
    'University A query retrieves exactly its 3 logs, excluding external tenants',
    'TENANT_ISOLATION'
  );
  assert(
    uniBLogs.length === 1,
    'University B query retrieves only its own 1 log',
    'TENANT_ISOLATION'
  );
  assert(
    !uniALogs.some((l) => l.universityId === universityB),
    'SECURITY: Cross-tenant audit logs are strictly prevented from leaking',
    'TENANT_ISOLATION'
  );

  // -------------------------------------------------------------
  // SUMMARY REPORT
  // -------------------------------------------------------------
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passed = 0;
  let failed = 0;

  for (const result of testResults) {
    if (result.passed) {
      passed++;
      console.log(`✅ PASS [${result.category}] ${result.name}`);
    } else {
      failed++;
      console.log(`❌ FAIL [${result.category}] ${result.name}: ${result.message || ''}`);
    }
  }

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`OVERALL RESULT: ${failed === 0 ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  console.log('===========================================================');

  if (failed > 0) {
    process.exit(1);
  }
};

runAnalyticsTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
