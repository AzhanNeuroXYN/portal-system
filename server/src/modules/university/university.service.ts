import { University } from '../../models/University.js';
import { Department } from '../../models/Department.js';
import { Program } from '../../models/Program.js';
import { AcademicSemester, SemesterStatus } from '../../models/AcademicSemester.js';
import { UpdateUniversityInput } from './university.validator.js';
import { logger } from '../../utils/logger.js';

export interface UniversityOrgStats {
  totalDepartments: number;
  activeDepartments: number;
  totalPrograms: number;
  activePrograms: number;
  totalSemesters: number;
  activeSemester: {
    id: string;
    name: string;
    academicYear: string;
    startDate: Date;
    endDate: Date;
  } | null;
}

export class UniversityService {
  public static async getUniversityProfile(universityId: string) {
    const university = await University.findById(universityId);
    if (!university) {
      throw new Error('University profile not found');
    }

    // Compute live organizational hierarchy stats
    const [
      totalDepartments,
      activeDepartments,
      totalPrograms,
      activePrograms,
      totalSemesters,
      activeSemesterDoc,
    ] = await Promise.all([
      Department.countDocuments({ universityId }),
      Department.countDocuments({ universityId, isActive: true }),
      Program.countDocuments({ universityId }),
      Program.countDocuments({ universityId, isActive: true }),
      AcademicSemester.countDocuments({ universityId }),
      AcademicSemester.findOne({
        universityId,
        status: SemesterStatus.ACTIVE,
        isActive: true,
      }),
    ]);

    const stats: UniversityOrgStats = {
      totalDepartments,
      activeDepartments,
      totalPrograms,
      activePrograms,
      totalSemesters,
      activeSemester: activeSemesterDoc
        ? {
            id: activeSemesterDoc._id.toString(),
            name: activeSemesterDoc.name,
            academicYear: activeSemesterDoc.academicYear,
            startDate: activeSemesterDoc.startDate,
            endDate: activeSemesterDoc.endDate,
          }
        : null,
    };

    return { university, stats };
  }

  public static async updateUniversityProfile(
    universityId: string,
    updateData: UpdateUniversityInput
  ) {
    const university = await University.findById(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    // Check code uniqueness if being modified
    if (updateData.code && updateData.code !== university.code) {
      const existing = await University.findOne({
        code: updateData.code,
        _id: { $ne: universityId },
      });
      if (existing) {
        throw new Error(`University code '${updateData.code}' is already reserved`);
      }
    }

    // Check domain uniqueness if being modified
    if (updateData.domain && updateData.domain !== university.domain) {
      const existing = await University.findOne({
        domain: updateData.domain,
        _id: { $ne: universityId },
      });
      if (existing) {
        throw new Error(`University domain '${updateData.domain}' is already registered`);
      }
    }

    Object.assign(university, updateData);
    await university.save();

    logger.info(`University profile updated: ${university.name} (${university.code})`);
    return university;
  }
}
