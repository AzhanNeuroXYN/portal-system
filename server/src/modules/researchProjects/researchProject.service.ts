import { Types } from 'mongoose';
import { ResearchProject, IResearchProject } from '../../models/ResearchProject.js';
import { TeacherProfile } from '../../models/TeacherProfile.js';
import { AppError } from '../../utils/AppError.js';
import { ProjectStatus, VerificationStatus } from '../../constants/teacher.js';
import { UserRole } from '../../constants/roles.js';

export class ResearchProjectService {
  public static async createProject(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchProject> {
    const profile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!profile) {
      throw new AppError('Teacher profile required before adding research projects', 400, 'PROFILE_REQUIRED');
    }

    const project = await ResearchProject.create({
      ...payload,
      startDate: new Date(payload.startDate),
      endDate: payload.endDate ? new Date(payload.endDate) : undefined,
      teacherProfileId: profile._id,
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      verificationStatus: VerificationStatus.PENDING,
    });

    return project;
  }

  public static async getMyProjects(
    userId: string,
    universityId: string
  ): Promise<IResearchProject[]> {
    return ResearchProject.find({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    }).sort({ startDate: -1 });
  }

  public static async updateProject(
    id: string,
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchProject> {
    const project = await ResearchProject.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!project) {
      throw new AppError('Research project record not found', 404, 'NOT_FOUND');
    }

    if (project.userId.toString() !== userId) {
      throw new AppError('You are not authorized to update another faculty member\'s project', 403, 'NOT_OWNER');
    }

    delete payload.verificationStatus;
    delete payload.verifiedBy;
    delete payload.verifiedAt;
    delete payload.verificationNotes;

    if (payload.startDate) payload.startDate = new Date(payload.startDate);
    if (payload.endDate) payload.endDate = new Date(payload.endDate);

    Object.assign(project, payload);
    await project.save();

    return project;
  }

  public static async updateStatus(
    id: string,
    userId: string,
    universityId: string,
    status: ProjectStatus
  ): Promise<IResearchProject> {
    const project = await ResearchProject.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!project) {
      throw new AppError('Research project record not found', 404, 'NOT_FOUND');
    }

    if (project.userId.toString() !== userId) {
      throw new AppError('You are not authorized to modify this project\'s status', 403, 'NOT_OWNER');
    }

    project.status = status;
    await project.save();

    return project;
  }

  public static async adminVerifyProject(
    id: string,
    adminUserId: string,
    adminUniversityId: string,
    verificationStatus: VerificationStatus,
    verificationNotes?: string
  ): Promise<IResearchProject> {
    const project = await ResearchProject.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(adminUniversityId),
    });

    if (!project) {
      throw new AppError('Research project record not found in your university', 404, 'NOT_FOUND');
    }

    project.verificationStatus = verificationStatus;
    project.verificationNotes = verificationNotes || '';
    project.verifiedBy = new Types.ObjectId(adminUserId);
    project.verifiedAt = new Date();

    await project.save();
    return project;
  }

  public static async deleteProject(
    id: string,
    userId: string,
    universityId: string,
    userRole: string
  ): Promise<void> {
    const project = await ResearchProject.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!project) {
      throw new AppError('Research project record not found', 404, 'NOT_FOUND');
    }

    if (userRole !== UserRole.ADMIN && project.userId.toString() !== userId) {
      throw new AppError('You are not authorized to delete this project', 403, 'NOT_OWNER');
    }

    await ResearchProject.deleteOne({ _id: project._id });
  }

  public static async listProjects(
    universityId: string,
    filters: {
      teacherProfileId?: string;
      status?: string;
      verificationStatus?: string;
      search?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ projects: any[]; meta: any }> {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.verificationStatus) {
      query.verificationStatus = filters.verificationStatus;
    }

    if (filters.teacherProfileId) {
      query.teacherProfileId = new Types.ObjectId(filters.teacherProfileId);
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { researchArea: searchRegex },
        { fundingOrganization: searchRegex },
      ];
    }

    const [projects, total] = await Promise.all([
      ResearchProject.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('teacherProfileId', 'designation employeeId departmentId')
        .sort({ startDate: -1 })
        .skip(skip)
        .limit(limit),
      ResearchProject.countDocuments(query),
    ]);

    return {
      projects,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}
