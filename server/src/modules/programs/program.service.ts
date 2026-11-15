import { Types } from 'mongoose';
import { Program, IProgram, DegreeLevel } from '../../models/Program.js';
import { Department } from '../../models/Department.js';
import { CreateProgramInput, UpdateProgramInput } from './program.validator.js';
import { logger } from '../../utils/logger.js';

export interface ProgramQueryParams {
  departmentId?: string;
  degreeLevel?: DegreeLevel;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export class ProgramService {
  public static async createProgram(
    universityId: string,
    input: CreateProgramInput
  ): Promise<IProgram> {
    if (!Types.ObjectId.isValid(input.departmentId)) {
      throw new Error('Invalid department ID');
    }

    // 1. Verify target Department belongs to the authenticated user's university
    const department = await Department.findOne({
      _id: input.departmentId,
      universityId,
    });

    if (!department) {
      throw new Error(
        'Selected department does not exist or does not belong to your university'
      );
    }

    if (!department.isActive) {
      throw new Error('Cannot assign degree program to an inactive department');
    }

    const codeUpper = input.code.toUpperCase();

    // 2. Check code uniqueness within this university
    const existing = await Program.findOne({
      universityId,
      code: codeUpper,
    });

    if (existing) {
      throw new Error(`Degree program with code '${codeUpper}' already exists in your university`);
    }

    const program = await Program.create({
      ...input,
      code: codeUpper,
      universityId: new Types.ObjectId(universityId),
      departmentId: new Types.ObjectId(input.departmentId),
    });

    logger.info(`Degree program created: ${program.name} (${program.code})`);
    return program;
  }

  public static async getPrograms(universityId: string, params: ProgramQueryParams) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = { universityId };

    if (params.departmentId && Types.ObjectId.isValid(params.departmentId)) {
      filter.departmentId = new Types.ObjectId(params.departmentId);
    }

    if (params.degreeLevel) {
      filter.degreeLevel = params.degreeLevel;
    }

    if (params.isActive !== undefined) {
      filter.isActive = params.isActive;
    }

    if (params.search) {
      const searchRegex = new RegExp(params.search.trim(), 'i');
      filter.$or = [{ name: searchRegex }, { code: searchRegex }];
    }

    const [programs, total] = await Promise.all([
      Program.find(filter)
        .populate('departmentId', 'name code isActive')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit),
      Program.countDocuments(filter),
    ]);

    return {
      programs,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getProgramById(
    universityId: string,
    programId: string
  ): Promise<IProgram> {
    if (!Types.ObjectId.isValid(programId)) {
      throw new Error('Invalid program ID');
    }

    const program = await Program.findOne({
      _id: programId,
      universityId,
    }).populate('departmentId', 'name code isActive');

    if (!program) {
      throw new Error('Degree program not found in your university');
    }

    return program;
  }

  public static async updateProgram(
    universityId: string,
    programId: string,
    updateData: UpdateProgramInput
  ): Promise<IProgram> {
    const program = await this.getProgramById(universityId, programId);

    // If changing department, verify it belongs to this university
    if (updateData.departmentId && updateData.departmentId !== program.departmentId.toString()) {
      if (!Types.ObjectId.isValid(updateData.departmentId)) {
        throw new Error('Invalid department ID');
      }

      const department = await Department.findOne({
        _id: updateData.departmentId,
        universityId,
      });

      if (!department) {
        throw new Error('Selected department does not belong to your university');
      }
    }

    // If changing code, check uniqueness within university
    if (updateData.code) {
      const codeUpper = updateData.code.toUpperCase();
      if (codeUpper !== program.code) {
        const existing = await Program.findOne({
          universityId,
          code: codeUpper,
          _id: { $ne: programId },
        });

        if (existing) {
          throw new Error(`Degree program with code '${codeUpper}' already exists in your university`);
        }
        updateData.code = codeUpper;
      }
    }

    Object.assign(program, updateData);
    await program.save();

    logger.info(`Degree program updated: ${program.name} (${program.code})`);
    return program;
  }

  public static async toggleProgramStatus(
    universityId: string,
    programId: string,
    isActive: boolean
  ): Promise<IProgram> {
    const program = await this.getProgramById(universityId, programId);
    program.isActive = isActive;
    await program.save();

    logger.info(`Degree program status updated: ${program.code} isActive=${isActive}`);
    return program;
  }
}
