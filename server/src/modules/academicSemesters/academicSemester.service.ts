import { Types } from 'mongoose';
import {
  AcademicSemester,
  IAcademicSemester,
  SemesterStatus,
} from '../../models/AcademicSemester.js';
import {
  CreateAcademicSemesterInput,
  UpdateAcademicSemesterInput,
  UpdateSemesterStatusInput,
} from './academicSemester.validator.js';
import { logger } from '../../utils/logger.js';

export interface SemesterQueryParams {
  academicYear?: string;
  status?: SemesterStatus;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export class AcademicSemesterService {
  public static async createSemester(
    universityId: string,
    input: CreateAcademicSemesterInput
  ): Promise<IAcademicSemester> {
    // 1. Check uniqueness of (name + academicYear) within the university
    const existing = await AcademicSemester.findOne({
      universityId,
      name: input.name,
      academicYear: input.academicYear,
    });

    if (existing) {
      throw new Error(
        `Academic semester '${input.name} ${input.academicYear}' already exists in your university`
      );
    }

    // 2. Enforce Single Active Semester Policy
    if (input.status === SemesterStatus.ACTIVE) {
      const activeExisting = await AcademicSemester.findOne({
        universityId,
        status: SemesterStatus.ACTIVE,
      });

      if (activeExisting) {
        throw new Error(
          `University already has an ACTIVE semester ('${activeExisting.name} ${activeExisting.academicYear}'). Please complete or change it before activating another.`
        );
      }
    }

    const semester = await AcademicSemester.create({
      ...input,
      universityId: new Types.ObjectId(universityId),
    });

    logger.info(`Academic semester created: ${semester.name} ${semester.academicYear}`);
    return semester;
  }

  public static async getSemesters(
    universityId: string,
    params: SemesterQueryParams
  ) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = { universityId };

    if (params.academicYear) {
      filter.academicYear = params.academicYear;
    }

    if (params.status) {
      filter.status = params.status;
    }

    if (params.isActive !== undefined) {
      filter.isActive = params.isActive;
    }

    if (params.search) {
      const searchRegex = new RegExp(params.search.trim(), 'i');
      filter.$or = [{ name: searchRegex }, { academicYear: searchRegex }];
    }

    const [semesters, total] = await Promise.all([
      AcademicSemester.find(filter)
        .sort({ startDate: -1 })
        .skip(skip)
        .limit(limit),
      AcademicSemester.countDocuments(filter),
    ]);

    return {
      semesters,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getSemesterById(
    universityId: string,
    semesterId: string
  ): Promise<IAcademicSemester> {
    if (!Types.ObjectId.isValid(semesterId)) {
      throw new Error('Invalid semester ID');
    }

    const semester = await AcademicSemester.findOne({
      _id: semesterId,
      universityId,
    });

    if (!semester) {
      throw new Error('Academic semester not found in your university');
    }

    return semester;
  }

  public static async updateSemester(
    universityId: string,
    semesterId: string,
    updateData: UpdateAcademicSemesterInput
  ): Promise<IAcademicSemester> {
    const semester = await this.getSemesterById(universityId, semesterId);

    // If changing name or academicYear, check uniqueness
    const newName = updateData.name || semester.name;
    const newYear = updateData.academicYear || semester.academicYear;

    if (newName !== semester.name || newYear !== semester.academicYear) {
      const existing = await AcademicSemester.findOne({
        universityId,
        name: newName,
        academicYear: newYear,
        _id: { $ne: semesterId },
      });

      if (existing) {
        throw new Error(
          `Academic semester '${newName} ${newYear}' already exists in your university`
        );
      }
    }

    // If setting status to ACTIVE, verify no other active semester
    if (updateData.status === SemesterStatus.ACTIVE && semester.status !== SemesterStatus.ACTIVE) {
      const activeExisting = await AcademicSemester.findOne({
        universityId,
        status: SemesterStatus.ACTIVE,
        _id: { $ne: semesterId },
      });

      if (activeExisting) {
        throw new Error(
          `University already has an ACTIVE semester ('${activeExisting.name} ${activeExisting.academicYear}'). Complete it before activating this semester.`
        );
      }
    }

    Object.assign(semester, updateData);
    await semester.save();

    logger.info(`Academic semester updated: ${semester.name} ${semester.academicYear}`);
    return semester;
  }

  public static async updateSemesterStatus(
    universityId: string,
    semesterId: string,
    input: UpdateSemesterStatusInput
  ): Promise<IAcademicSemester> {
    const semester = await this.getSemesterById(universityId, semesterId);

    // Check conflict if activating
    if (input.status === SemesterStatus.ACTIVE && semester.status !== SemesterStatus.ACTIVE) {
      const activeExisting = await AcademicSemester.findOne({
        universityId,
        status: SemesterStatus.ACTIVE,
        _id: { $ne: semesterId },
      });

      if (activeExisting) {
        throw new Error(
          `University already has an ACTIVE semester ('${activeExisting.name} ${activeExisting.academicYear}'). Complete it before activating this semester.`
        );
      }
    }

    semester.status = input.status;
    if (input.isActive !== undefined) {
      semester.isActive = input.isActive;
    }

    await semester.save();
    logger.info(`Semester ${semester.name} ${semester.academicYear} status changed to ${semester.status}`);
    return semester;
  }
}
