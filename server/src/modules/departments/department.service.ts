import { Types } from 'mongoose';
import { Department, IDepartment } from '../../models/Department.js';
import { Program } from '../../models/Program.js';
import { CreateDepartmentInput, UpdateDepartmentInput } from './department.validator.js';
import { logger } from '../../utils/logger.js';

export interface DepartmentQueryParams {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export class DepartmentService {
  public static async createDepartment(
    universityId: string,
    input: CreateDepartmentInput
  ): Promise<IDepartment> {
    const codeUpper = input.code.toUpperCase();

    // Check code uniqueness within this university
    const existing = await Department.findOne({
      universityId,
      code: codeUpper,
    });

    if (existing) {
      throw new Error(`Department with code '${codeUpper}' already exists in your university`);
    }

    const department = await Department.create({
      ...input,
      code: codeUpper,
      universityId: new Types.ObjectId(universityId),
    });

    logger.info(`Department created: ${department.name} (${department.code}) in university ${universityId}`);
    return department;
  }

  public static async getDepartments(
    universityId: string,
    params: DepartmentQueryParams
  ) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = { universityId };

    if (params.isActive !== undefined) {
      filter.isActive = params.isActive;
    }

    if (params.search) {
      const searchRegex = new RegExp(params.search.trim(), 'i');
      filter.$or = [{ name: searchRegex }, { code: searchRegex }];
    }

    const [departments, total] = await Promise.all([
      Department.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
      Department.countDocuments(filter),
    ]);

    return {
      departments,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getDepartmentById(
    universityId: string,
    departmentId: string
  ): Promise<IDepartment> {
    if (!Types.ObjectId.isValid(departmentId)) {
      throw new Error('Invalid department ID');
    }

    const department = await Department.findOne({
      _id: departmentId,
      universityId,
    });

    if (!department) {
      throw new Error('Department not found in your university');
    }

    return department;
  }

  public static async updateDepartment(
    universityId: string,
    departmentId: string,
    updateData: UpdateDepartmentInput
  ): Promise<IDepartment> {
    const department = await this.getDepartmentById(universityId, departmentId);

    if (updateData.code) {
      const codeUpper = updateData.code.toUpperCase();
      if (codeUpper !== department.code) {
        const existing = await Department.findOne({
          universityId,
          code: codeUpper,
          _id: { $ne: departmentId },
        });

        if (existing) {
          throw new Error(`Department with code '${codeUpper}' already exists in your university`);
        }
        updateData.code = codeUpper;
      }
    }

    Object.assign(department, updateData);
    await department.save();

    logger.info(`Department updated: ${department.name} (${department.code})`);
    return department;
  }

  public static async toggleDepartmentStatus(
    universityId: string,
    departmentId: string,
    isActive: boolean
  ): Promise<IDepartment> {
    const department = await this.getDepartmentById(universityId, departmentId);

    // If deactivating, verify whether active degree programs depend on it
    if (!isActive) {
      const activeProgramsCount = await Program.countDocuments({
        universityId,
        departmentId,
        isActive: true,
      });

      if (activeProgramsCount > 0) {
        logger.warn(
          `Deactivating department ${department.name} with ${activeProgramsCount} active programs.`
        );
      }
    }

    department.isActive = isActive;
    await department.save();

    logger.info(`Department status changed: ${department.code} isActive=${isActive}`);
    return department;
  }
}
