import { Types } from 'mongoose';
import { FeeStructure, IFeeStructure } from '../../models/FeeStructure.js';
import { Program } from '../../models/Program.js';
import { AcademicSemester } from '../../models/AcademicSemester.js';
import { FeeVoucher } from '../../models/FeeVoucher.js';
import { CreateFeeStructureInput, UpdateFeeStructureInput, QueryFeeStructureInput } from './fee.validator.js';

export class FeeService {
  static async createFeeStructure(
    universityId: string,
    input: CreateFeeStructureInput
  ): Promise<IFeeStructure> {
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

    const existing = await FeeStructure.findOne({
      programId: program._id,
      semesterId: semester._id,
    });

    if (existing) {
      const error: any = new Error(
        'A fee structure has already been defined for this degree program in the specified academic semester'
      );
      error.statusCode = 409;
      error.code = 'FEE_STRUCTURE_ALREADY_EXISTS';
      throw error;
    }

    const feeStructure = await FeeStructure.create({
      programId: program._id,
      semesterId: semester._id,
      universityId: new Types.ObjectId(universityId),
      tuitionFee: input.tuitionFee,
      labFee: input.labFee || 0,
      libraryFee: input.libraryFee || 0,
      examFee: input.examFee || 0,
    });

    await feeStructure.populate([
      { path: 'programId', select: 'name code degreeLevel' },
      { path: 'semesterId', select: 'name academicYear status' },
    ]);

    return feeStructure;
  }

  static async listFeeStructures(
    universityId: string,
    query: QueryFeeStructureInput
  ): Promise<IFeeStructure[]> {
    const filter: any = { universityId: new Types.ObjectId(universityId) };

    if (query.programId) {
      filter.programId = new Types.ObjectId(query.programId);
    }

    if (query.semesterId) {
      filter.semesterId = new Types.ObjectId(query.semesterId);
    }

    const feeStructures = await FeeStructure.find(filter)
      .populate('programId', 'name code degreeLevel')
      .populate('semesterId', 'name academicYear status')
      .sort({ createdAt: -1 });

    return feeStructures;
  }

  static async getFeeStructureById(universityId: string, id: string): Promise<IFeeStructure> {
    const feeStructure = await FeeStructure.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('programId', 'name code degreeLevel')
      .populate('semesterId', 'name academicYear status');

    if (!feeStructure) {
      const error: any = new Error('Fee structure not found');
      error.statusCode = 404;
      error.code = 'FEE_STRUCTURE_NOT_FOUND';
      throw error;
    }

    return feeStructure;
  }

  static async updateFeeStructure(
    universityId: string,
    id: string,
    input: UpdateFeeStructureInput
  ): Promise<IFeeStructure> {
    const feeStructure = await FeeStructure.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!feeStructure) {
      const error: any = new Error('Fee structure not found');
      error.statusCode = 404;
      error.code = 'FEE_STRUCTURE_NOT_FOUND';
      throw error;
    }

    if (input.tuitionFee !== undefined) feeStructure.tuitionFee = input.tuitionFee;
    if (input.labFee !== undefined) feeStructure.labFee = input.labFee;
    if (input.libraryFee !== undefined) feeStructure.libraryFee = input.libraryFee;
    if (input.examFee !== undefined) feeStructure.examFee = input.examFee;

    await feeStructure.save();

    await feeStructure.populate([
      { path: 'programId', select: 'name code degreeLevel' },
      { path: 'semesterId', select: 'name academicYear status' },
    ]);

    return feeStructure;
  }

  static async deleteFeeStructure(universityId: string, id: string): Promise<void> {
    const feeStructure = await FeeStructure.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!feeStructure) {
      const error: any = new Error('Fee structure not found');
      error.statusCode = 404;
      error.code = 'FEE_STRUCTURE_NOT_FOUND';
      throw error;
    }

    const vouchersCount = await FeeVoucher.countDocuments({
      feeStructureId: feeStructure._id,
    });

    if (vouchersCount > 0) {
      const error: any = new Error(
        `Cannot delete fee structure. There are ${vouchersCount} existing student fee voucher(s) linked to this structure.`
      );
      error.statusCode = 400;
      error.code = 'VOUCHERS_EXIST_FOR_STRUCTURE';
      throw error;
    }

    await FeeStructure.deleteOne({ _id: feeStructure._id });
  }
}
