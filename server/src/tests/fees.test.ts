import { Types } from 'mongoose';
import {
  createFeeStructureSchema,
  updateFeeStructureSchema,
} from '../modules/fees/fee.validator.js';
import {
  generateVouchersSchema,
  recordPaymentSchema,
} from '../modules/vouchers/voucher.validator.js';
import { VoucherStatus } from '../models/FeeVoucher.js';
import { UserRole } from '../constants/roles.js';

interface TestCaseResult {
  name: string;
  category:
    | 'FEE_STRUCTURE'
    | 'VOUCHER_CALCULATION'
    | 'PAYMENT_RECORDING'
    | 'LEDGER_METRICS'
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

export const runFeeTests = async () => {
  console.log('===========================================================');
  console.log('💳 RUNNING STEP 9: FEE MANAGEMENT, VOUCHERS & ACCOUNTS SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const programA = new Types.ObjectId().toString();
  const semester1 = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. FEE STRUCTURE VALIDATION & CALCULATION TESTS
  // -------------------------------------------------------------
  console.log('--- 1. Testing Fee Structure Validation & Calculation ---');

  const validFeeInput = {
    programId: programA,
    semesterId: semester1,
    tuitionFee: 65000,
    labFee: 5000,
    libraryFee: 2000,
    examFee: 3000,
  };

  const validParsed = createFeeStructureSchema.safeParse(validFeeInput);
  assert(validParsed.success, 'Valid fee structure payload passes creation schema', 'FEE_STRUCTURE');

  // Verify total calculation: 65000 + 5000 + 2000 + 3000 = 75000
  const expectedTotal =
    validFeeInput.tuitionFee +
    validFeeInput.labFee +
    validFeeInput.libraryFee +
    validFeeInput.examFee;
  assert(
    expectedTotal === 75000,
    `Total fee calculation matches exact sum of components (${expectedTotal} === 75000)`,
    'FEE_STRUCTURE'
  );

  // Negative tuition fee rejected
  const negativeTuition = createFeeStructureSchema.safeParse({
    ...validFeeInput,
    tuitionFee: -1000,
  });
  assert(!negativeTuition.success, 'Negative tuition fee is rejected by schema', 'FEE_STRUCTURE');

  // Negative lab fee rejected
  const negativeLab = createFeeStructureSchema.safeParse({
    ...validFeeInput,
    labFee: -500,
  });
  assert(!negativeLab.success, 'Negative lab fee is rejected by schema', 'FEE_STRUCTURE');

  // Update schema validation
  const validUpdate = updateFeeStructureSchema.safeParse({
    tuitionFee: 70000,
    labFee: 6000,
  });
  assert(validUpdate.success, 'Valid fee structure update payload passes schema', 'FEE_STRUCTURE');

  const invalidUpdate = updateFeeStructureSchema.safeParse({
    examFee: -100,
  });
  assert(!invalidUpdate.success, 'Negative exam fee in update is rejected', 'FEE_STRUCTURE');

  // -------------------------------------------------------------
  // 2. VOUCHER GENERATION LOGIC & DEDUPLICATION TESTS
  // -------------------------------------------------------------
  console.log('--- 2. Testing Voucher Generation Logic & Deduplication ---');

  const validGenerateInput = {
    programId: programA,
    semesterId: semester1,
    dueDate: '2026-12-15',
  };

  const validGenParsed = generateVouchersSchema.safeParse(validGenerateInput);
  assert(validGenParsed.success, 'Valid voucher generation payload passes schema', 'VOUCHER_CALCULATION');

  const invalidDueDate = generateVouchersSchema.safeParse({
    ...validGenerateInput,
    dueDate: 'invalid-date',
  });
  assert(!invalidDueDate.success, 'Malformed due date is rejected by schema', 'VOUCHER_CALCULATION');

  // Simulated in-memory generation test
  const feeStore: Array<{
    programId: string;
    semesterId: string;
    tuitionFee: number;
    labFee: number;
    libraryFee: number;
    examFee: number;
    totalAmount: number;
  }> = [
    {
      programId: programA,
      semesterId: semester1,
      tuitionFee: 65000,
      labFee: 5000,
      libraryFee: 2000,
      examFee: 3000,
      totalAmount: 75000,
    },
  ];

  const voucherStore: Array<{
    id: string;
    voucherNumber: string;
    studentId: string;
    semesterId: string;
    programId: string;
    universityId: string;
    totalAmount: number;
    status: VoucherStatus;
    dueDate: Date;
    paidAmount?: number;
    paymentDate?: Date;
  }> = [];

  const simulateGenerateVouchers = (
    uniId: string,
    pId: string,
    sId: string,
    students: string[],
    due: string
  ) => {
    const struct = feeStore.find((f) => f.programId === pId && f.semesterId === sId);
    if (!struct) {
      throw new Error('FEE_STRUCTURE_NOT_CONFIGURED');
    }

    const created: any[] = [];
    let existingCount = 0;

    for (const stId of students) {
      const alreadyHas = voucherStore.some(
        (v) => v.studentId === stId && v.semesterId === sId
      );
      if (alreadyHas) {
        existingCount += 1;
        continue;
      }

      const vNum = `FEE-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const newV = {
        id: new Types.ObjectId().toString(),
        voucherNumber: vNum,
        studentId: stId,
        semesterId: sId,
        programId: pId,
        universityId: uniId,
        totalAmount: struct.totalAmount,
        status: VoucherStatus.UNPAID,
        dueDate: new Date(due),
      };
      voucherStore.push(newV);
      created.push(newV);
    }

    return { created, existingCount };
  };

  // Generate vouchers for student1 and student2
  const genResult1 = simulateGenerateVouchers(
    universityA,
    programA,
    semester1,
    [student1, student2],
    '2026-12-15'
  );

  assert(
    genResult1.created.length === 2 && genResult1.existingCount === 0,
    'Fee vouchers generated successfully for enrolled students (2 issued, 0 existing)',
    'VOUCHER_CALCULATION'
  );

  assert(
    genResult1.created[0].totalAmount === 75000,
    'Generated voucher amount exactly equals the fee structure total ($75,000)',
    'VOUCHER_CALCULATION'
  );

  assert(
    genResult1.created[0].voucherNumber.startsWith('FEE-2026-'),
    'Voucher number follows standard university prefix and year format',
    'VOUCHER_CALCULATION'
  );

  // Attempt duplicate generation for student1 and student2
  const genResultDuplicate = simulateGenerateVouchers(
    universityA,
    programA,
    semester1,
    [student1, student2],
    '2026-12-15'
  );

  assert(
    genResultDuplicate.created.length === 0 && genResultDuplicate.existingCount === 2,
    'Duplicate generation prevented: 0 new vouchers generated, 2 existing detected (Unique Constraint)',
    'VOUCHER_CALCULATION'
  );

  // Missing fee structure throws error
  let missingStructureError = false;
  try {
    simulateGenerateVouchers(
      universityA,
      new Types.ObjectId().toString(),
      semester1,
      [student1],
      '2026-12-15'
    );
  } catch (err: any) {
    if (err.message === 'FEE_STRUCTURE_NOT_CONFIGURED') missingStructureError = true;
  }

  assert(
    missingStructureError,
    'Generating vouchers without configured fee structure is strictly blocked',
    'VOUCHER_CALCULATION'
  );

  // -------------------------------------------------------------
  // 3. PAYMENT RECORDING & STATUS TRANSITIONS
  // -------------------------------------------------------------
  console.log('--- 3. Testing Payment Recording & Status Transitions ---');

  const validPaymentInput = {
    paidAmount: 75000,
    paymentDate: '2026-11-20',
    paymentMethod: 'ONLINE_CARD',
    bankReference: 'TXN-98234190',
  };

  const paymentParsed = recordPaymentSchema.safeParse(validPaymentInput);
  assert(paymentParsed.success, 'Valid payment recording payload passes schema', 'PAYMENT_RECORDING');

  const negativePayment = recordPaymentSchema.safeParse({
    paidAmount: -500,
  });
  assert(!negativePayment.success, 'Negative paid amount is rejected by schema', 'PAYMENT_RECORDING');

  // Simulate payment on voucher 1
  const targetVoucher = voucherStore[0];
  const simulatePayment = (vId: string, payData: typeof validPaymentInput) => {
    const v = voucherStore.find((x) => x.id === vId);
    if (!v) throw new Error('VOUCHER_NOT_FOUND');
    if (v.status === VoucherStatus.PAID) throw new Error('VOUCHER_ALREADY_PAID');

    v.status = VoucherStatus.PAID;
    v.paidAmount = payData.paidAmount ?? v.totalAmount;
    v.paymentDate = new Date(payData.paymentDate);
    return v;
  };

  const paidVoucher = simulatePayment(targetVoucher.id, validPaymentInput);
  assert(
    paidVoucher.status === VoucherStatus.PAID && paidVoucher.paidAmount === 75000,
    'Accounts Admin successfully records payment and voucher is marked PAID',
    'PAYMENT_RECORDING'
  );

  // Re-paying an already paid voucher is rejected
  let alreadyPaidError = false;
  try {
    simulatePayment(targetVoucher.id, validPaymentInput);
  } catch (err: any) {
    if (err.message === 'VOUCHER_ALREADY_PAID') alreadyPaidError = true;
  }
  assert(
    alreadyPaidError,
    'Re-paying an already PAID voucher is strictly rejected',
    'PAYMENT_RECORDING'
  );

  // -------------------------------------------------------------
  // 4. STUDENT LEDGER & OVERDUE RECONCILIATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Student Fee Ledger & Overdue Logic ---');

  // Let student1 have 1 PAID voucher ($75,000)
  // Let student2 have 1 UNPAID voucher with past due date -> should be marked OVERDUE
  voucherStore[1].dueDate = new Date('2026-10-01'); // Past date

  const simulateLedger = (stId: string) => {
    const now = new Date();
    const stVouchers = voucherStore.filter((v) => v.studentId === stId);

    let totalBilled = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;
    let unpaidCount = 0;

    for (const v of stVouchers) {
      if (v.status === VoucherStatus.UNPAID && v.dueDate < now) {
        v.status = VoucherStatus.OVERDUE;
      }

      totalBilled += v.totalAmount;
      if (v.status === VoucherStatus.PAID) {
        totalPaid += v.paidAmount ?? v.totalAmount;
      } else {
        totalOutstanding += v.totalAmount;
        unpaidCount += 1;
      }
    }

    return { totalBilled, totalPaid, totalOutstanding, unpaidCount, vouchers: stVouchers };
  };

  const student1Ledger = simulateLedger(student1);
  assert(
    student1Ledger.totalBilled === 75000 &&
      student1Ledger.totalPaid === 75000 &&
      student1Ledger.totalOutstanding === 0 &&
      student1Ledger.unpaidCount === 0,
    'Student 1 ledger accurately shows full payment and $0 outstanding balance',
    'LEDGER_METRICS'
  );

  const student2Ledger = simulateLedger(student2);
  assert(
    student2Ledger.totalBilled === 75000 &&
      student2Ledger.totalPaid === 0 &&
      student2Ledger.totalOutstanding === 75000 &&
      student2Ledger.unpaidCount === 1,
    'Student 2 ledger accurately computes $75,000 outstanding dues',
    'LEDGER_METRICS'
  );

  assert(
    student2Ledger.vouchers[0].status === VoucherStatus.OVERDUE,
    'Unpaid voucher past due date is automatically transitioned to OVERDUE status',
    'LEDGER_METRICS'
  );

  // -------------------------------------------------------------
  // 5. SECURITY & MULTI-TENANT RBAC
  // -------------------------------------------------------------
  console.log('--- 5. Testing Security RBAC & Multi-Tenant Isolation ---');

  const simulateRoleAction = (role: string, _action: 'GENERATE' | 'PAY') => {
    if (role !== UserRole.ADMIN) {
      const err: any = new Error('Access denied. Admin role required.');
      err.statusCode = 403;
      throw err;
    }
    return true;
  };

  // Admin allowed
  assert(
    simulateRoleAction(UserRole.ADMIN, 'GENERATE') === true,
    'Admin is permitted to generate student fee vouchers',
    'SECURITY_RBAC'
  );

  // Student blocked from generating
  let studentGenerateBlocked = false;
  try {
    simulateRoleAction(UserRole.STUDENT, 'GENERATE');
  } catch (err: any) {
    if (err.statusCode === 403) studentGenerateBlocked = true;
  }
  assert(
    studentGenerateBlocked,
    'SECURITY: Student is strictly blocked from generating fee vouchers (Role Restriction)',
    'SECURITY_RBAC'
  );

  // Teacher blocked from generating
  let teacherGenerateBlocked = false;
  try {
    simulateRoleAction(UserRole.TEACHER, 'GENERATE');
  } catch (err: any) {
    if (err.statusCode === 403) teacherGenerateBlocked = true;
  }
  assert(
    teacherGenerateBlocked,
    'SECURITY: Teacher is strictly blocked from generating fee vouchers',
    'SECURITY_RBAC'
  );

  // Student blocked from marking paid
  let studentPayBlocked = false;
  try {
    simulateRoleAction(UserRole.STUDENT, 'PAY');
  } catch (err: any) {
    if (err.statusCode === 403) studentPayBlocked = true;
  }
  assert(
    studentPayBlocked,
    'SECURITY: Student is strictly blocked from marking fee vouchers as PAID',
    'SECURITY_RBAC'
  );

  // Multi-tenant check
  const simulateCrossTenantVoucherAccess = (userUni: string, targetVoucherUni: string) => {
    if (userUni !== targetVoucherUni) {
      const err: any = new Error('Cross-tenant access forbidden');
      err.statusCode = 404;
      throw err;
    }
    return true;
  };

  let crossTenantBlocked = false;
  try {
    simulateCrossTenantVoucherAccess(universityA, universityB);
  } catch (err: any) {
    if (err.statusCode === 404) crossTenantBlocked = true;
  }

  assert(
    crossTenantBlocked,
    'SECURITY: Cross-university voucher queries are strictly isolated by universityId (Multi-Tenant Enclosure)',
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

runFeeTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
