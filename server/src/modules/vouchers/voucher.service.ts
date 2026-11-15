import { Types } from 'mongoose';
import crypto from 'crypto';
import { FeeVoucher, IFeeVoucher, VoucherStatus } from '../../models/FeeVoucher.js';
import { FeeStructure } from '../../models/FeeStructure.js';
import { Program } from '../../models/Program.js';
import { AcademicSemester } from '../../models/AcademicSemester.js';
import { Course } from '../../models/Course.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { User } from '../../models/User.js';
import { UserRole } from '../../constants/roles.js';
import { GenerateVouchersInput, RecordPaymentInput, QueryVouchersInput } from './voucher.validator.js';
import { AnalyticsService } from '../analytics/analytics.service.js';
import { AuditAction } from '../../models/AuditLog.js';

export interface StudentFeeSummary {
  vouchers: IFeeVoucher[];
  totalBilled: number;
  totalPaid: number;
  totalOutstanding: number;
  unpaidCount: number;
}

export class VoucherService {
  /**
   * Helper to generate a unique university fee voucher number (e.g. FEE-2026-839201)
   */
  private static async generateUniqueVoucherNumber(year: number): Promise<string> {
    let unique = false;
    let voucherNum = '';
    while (!unique) {
      const randomCode = crypto.randomInt(100000, 999999).toString();
      voucherNum = `FEE-${year}-${randomCode}`;
      const existing = await FeeVoucher.findOne({ voucherNumber: voucherNum });
      if (!existing) {
        unique = true;
      }
    }
    return voucherNum;
  }

  /**
   * Automatically generate fee vouchers for students enrolled in a degree program for a given semester
   */
  static async generateVouchers(
    universityId: string,
    input: GenerateVouchersInput
  ): Promise<{
    totalEligibleStudents: number;
    generatedCount: number;
    existingCount: number;
    vouchers: IFeeVoucher[];
  }> {
    const program = await Program.findOne({
      _id: new Types.ObjectId(input.programId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!program) {
      const error: any = new Error('Degree program not found in this university');
      error.statusCode = 404;
      error.code = 'PROGRAM_NOT_FOUND';
      throw error;
    }

    const semester = await AcademicSemester.findOne({
      _id: new Types.ObjectId(input.semesterId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!semester) {
      const error: any = new Error('Academic semester not found in this university');
      error.statusCode = 404;
      error.code = 'SEMESTER_NOT_FOUND';
      throw error;
    }

    const feeStructure = await FeeStructure.findOne({
      programId: program._id,
      semesterId: semester._id,
      universityId: new Types.ObjectId(universityId),
    });

    if (!feeStructure) {
      const error: any = new Error(
        `No fee structure configured for ${program.name} in ${semester.name}. Please configure fee structure first.`
      );
      error.statusCode = 400;
      error.code = 'FEE_STRUCTURE_NOT_CONFIGURED';
      throw error;
    }

    const totalAmount =
      (feeStructure.tuitionFee || 0) +
      (feeStructure.labFee || 0) +
      (feeStructure.libraryFee || 0) +
      (feeStructure.examFee || 0);

    // Identify candidate student IDs
    let targetStudentIds: Types.ObjectId[] = [];

    if (input.studentIds && input.studentIds.length > 0) {
      const validUsers = await User.find({
        _id: { $in: input.studentIds.map((id) => new Types.ObjectId(id)) },
        universityId: new Types.ObjectId(universityId),
        role: UserRole.STUDENT,
      }).select('_id');
      targetStudentIds = validUsers.map((u) => u._id);
    } else {
      // Find courses belonging to this program
      const courses = await Course.find({
        programId: program._id,
        universityId: new Types.ObjectId(universityId),
      }).select('_id');

      const courseIds = courses.map((c) => c._id);

      // Find enrollments in these courses for this semester
      const enrollments = await Enrollment.find({
        courseId: { $in: courseIds },
        semesterId: semester._id,
        status: { $in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED] },
        universityId: new Types.ObjectId(universityId),
      }).select('studentId');

      const enrolledIds = Array.from(new Set(enrollments.map((e) => e.studentId.toString())));

      if (enrolledIds.length > 0) {
        targetStudentIds = enrolledIds.map((id) => new Types.ObjectId(id));
      } else {
        // Fallback: If no course enrollments found yet, grab enrolled students for this semester or all students in university
        const semesterEnrollments = await Enrollment.find({
          semesterId: semester._id,
          universityId: new Types.ObjectId(universityId),
        }).select('studentId');

        const semStudentIds = Array.from(new Set(semesterEnrollments.map((e) => e.studentId.toString())));
        if (semStudentIds.length > 0) {
          targetStudentIds = semStudentIds.map((id) => new Types.ObjectId(id));
        } else {
          const allStudents = await User.find({
            universityId: new Types.ObjectId(universityId),
            role: UserRole.STUDENT,
          }).select('_id');
          targetStudentIds = allStudents.map((s) => s._id);
        }
      }
    }

    if (targetStudentIds.length === 0) {
      return {
        totalEligibleStudents: 0,
        generatedCount: 0,
        existingCount: 0,
        vouchers: [],
      };
    }

    // Check which students already have a voucher for this semester
    const existingVouchers = await FeeVoucher.find({
      semesterId: semester._id,
      studentId: { $in: targetStudentIds },
    }).select('studentId');

    const existingStudentSet = new Set(existingVouchers.map((v) => v.studentId.toString()));
    const studentsToGenerate = targetStudentIds.filter((id) => !existingStudentSet.has(id.toString()));

    const currentYear = new Date().getFullYear();
    const dueDate = new Date(input.dueDate);
    const createdVouchers: IFeeVoucher[] = [];

    for (const studentId of studentsToGenerate) {
      const voucherNumber = await VoucherService.generateUniqueVoucherNumber(currentYear);

      const voucher = await FeeVoucher.create({
        studentId,
        semesterId: semester._id,
        programId: program._id,
        feeStructureId: feeStructure._id,
        universityId: new Types.ObjectId(universityId),
        voucherNumber,
        totalAmount,
        tuitionFee: feeStructure.tuitionFee,
        labFee: feeStructure.labFee,
        libraryFee: feeStructure.libraryFee,
        examFee: feeStructure.examFee,
        dueDate,
        status: VoucherStatus.UNPAID,
      });

      createdVouchers.push(voucher);
    }

    return {
      totalEligibleStudents: targetStudentIds.length,
      generatedCount: createdVouchers.length,
      existingCount: existingVouchers.length,
      vouchers: createdVouchers,
    };
  }

  /**
   * Accounts Admin marks a fee voucher as PAID
   */
  static async recordPayment(
    universityId: string,
    voucherId: string,
    input: RecordPaymentInput
  ): Promise<IFeeVoucher> {
    const voucher = await FeeVoucher.findOne({
      _id: new Types.ObjectId(voucherId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!voucher) {
      const error: any = new Error('Fee voucher not found');
      error.statusCode = 404;
      error.code = 'VOUCHER_NOT_FOUND';
      throw error;
    }

    if (voucher.status === VoucherStatus.PAID) {
      const error: any = new Error('This fee voucher has already been marked as PAID');
      error.statusCode = 400;
      error.code = 'VOUCHER_ALREADY_PAID';
      throw error;
    }

    voucher.status = VoucherStatus.PAID;
    voucher.paidAmount = input.paidAmount !== undefined ? input.paidAmount : voucher.totalAmount;
    voucher.paymentDate = input.paymentDate ? new Date(input.paymentDate) : new Date();
    voucher.paymentMethod = input.paymentMethod || 'BANK_TRANSFER';
    if (input.bankReference) voucher.bankReference = input.bankReference;
    if (input.remarks) voucher.remarks = input.remarks;

    await voucher.save();

    await voucher.populate([
      { path: 'studentId', select: 'firstName lastName email identifier' },
      { path: 'semesterId', select: 'name academicYear status' },
      { path: 'programId', select: 'name code degreeLevel' },
    ]);

    // Record audit log entry (non-blocking)
    AnalyticsService.recordAuditLog({
      universityId: voucher.universityId,
      actorId: (voucher.studentId as any)?._id || voucher.studentId,
      action: AuditAction.UPDATE,
      targetEntity: 'FeeVoucher',
      targetId: voucher._id,
      metadata: {
        voucherNumber: voucher.voucherNumber,
        paidAmount: voucher.paidAmount,
        status: VoucherStatus.PAID,
        bankReference: voucher.bankReference,
      },
    }).catch(() => {});

    return voucher;
  }

  /**
   * Get student's fee ledger, past vouchers, and dues summary
   */
  static async getStudentLedger(universityId: string, studentId: string): Promise<StudentFeeSummary> {
    const now = new Date();

    // Auto-update overdue vouchers for this student
    await FeeVoucher.updateMany(
      {
        universityId: new Types.ObjectId(universityId),
        studentId: new Types.ObjectId(studentId),
        status: VoucherStatus.UNPAID,
        dueDate: { $lt: now },
      },
      { $set: { status: VoucherStatus.OVERDUE } }
    );

    const vouchers = await FeeVoucher.find({
      universityId: new Types.ObjectId(universityId),
      studentId: new Types.ObjectId(studentId),
    })
      .populate('semesterId', 'name academicYear status')
      .populate('programId', 'name code degreeLevel')
      .sort({ createdAt: -1 });

    let totalBilled = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;
    let unpaidCount = 0;

    for (const v of vouchers) {
      totalBilled += v.totalAmount;
      if (v.status === VoucherStatus.PAID) {
        totalPaid += v.paidAmount ?? v.totalAmount;
      } else {
        totalOutstanding += v.totalAmount;
        unpaidCount += 1;
      }
    }

    return {
      vouchers,
      totalBilled,
      totalPaid,
      totalOutstanding,
      unpaidCount,
    };
  }

  /**
   * List fee vouchers for Accounts Admin with search and status filtering
   */
  static async listVouchers(
    universityId: string,
    query: QueryVouchersInput
  ): Promise<{
    vouchers: IFeeVoucher[];
    total: number;
    page: number;
    totalPages: number;
    metrics: {
      totalBilled: number;
      totalPaid: number;
      totalUnpaid: number;
      totalOverdue: number;
    };
  }> {
    const now = new Date();

    // Auto-mark overdue vouchers across university
    await FeeVoucher.updateMany(
      {
        universityId: new Types.ObjectId(universityId),
        status: VoucherStatus.UNPAID,
        dueDate: { $lt: now },
      },
      { $set: { status: VoucherStatus.OVERDUE } }
    );

    const filter: any = { universityId: new Types.ObjectId(universityId) };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.semesterId) {
      filter.semesterId = new Types.ObjectId(query.semesterId);
    }

    if (query.programId) {
      filter.programId = new Types.ObjectId(query.programId);
    }

    if (query.studentId) {
      filter.studentId = new Types.ObjectId(query.studentId);
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ voucherNumber: searchRegex }, { remarks: searchRegex }];
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [vouchers, total] = await Promise.all([
      FeeVoucher.find(filter)
        .populate('studentId', 'firstName lastName email identifier')
        .populate('semesterId', 'name academicYear status')
        .populate('programId', 'name code degreeLevel')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      FeeVoucher.countDocuments(filter),
    ]);

    // Financial KPI aggregation across university
    const allUniversityVouchers = await FeeVoucher.find({
      universityId: new Types.ObjectId(universityId),
    }).select('status totalAmount paidAmount');

    let totalBilled = 0;
    let totalPaid = 0;
    let totalUnpaid = 0;
    let totalOverdue = 0;

    for (const v of allUniversityVouchers) {
      totalBilled += v.totalAmount;
      if (v.status === VoucherStatus.PAID) {
        totalPaid += v.paidAmount ?? v.totalAmount;
      } else if (v.status === VoucherStatus.OVERDUE) {
        totalOverdue += v.totalAmount;
      } else {
        totalUnpaid += v.totalAmount;
      }
    }

    return {
      vouchers,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      metrics: {
        totalBilled,
        totalPaid,
        totalUnpaid,
        totalOverdue,
      },
    };
  }

  /**
   * Get single voucher details
   */
  static async getVoucherById(universityId: string, id: string): Promise<IFeeVoucher> {
    const voucher = await FeeVoucher.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('studentId', 'firstName lastName email identifier')
      .populate('semesterId', 'name academicYear status')
      .populate('programId', 'name code degreeLevel')
      .populate('feeStructureId');

    if (!voucher) {
      const error: any = new Error('Fee voucher not found');
      error.statusCode = 404;
      error.code = 'VOUCHER_NOT_FOUND';
      throw error;
    }

    return voucher;
  }
}
