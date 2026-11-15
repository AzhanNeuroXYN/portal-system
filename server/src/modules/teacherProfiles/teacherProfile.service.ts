import { Types } from 'mongoose';
import { TeacherProfile, ITeacherProfile } from '../../models/TeacherProfile.js';
import { SupervisorProfile } from '../../models/SupervisorProfile.js';
import { Department } from '../../models/Department.js';
import { ResearchExpertise } from '../../models/ResearchExpertise.js';
import { ResearchPublication } from '../../models/ResearchPublication.js';
import { ResearchProject } from '../../models/ResearchProject.js';
import { AppError } from '../../utils/AppError.js';
import { VerificationStatus, ProfileVisibility } from '../../constants/teacher.js';
import { UserRole } from '../../constants/roles.js';

export class TeacherProfileService {
  public static async getMyProfile(
    userId: string,
    universityId: string
  ): Promise<{
    profile: ITeacherProfile | null;
    supervisor: any | null;
    expertiseCount: number;
    publicationsCount: number;
    projectsCount: number;
  }> {
    const profile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    }).populate('departmentId', 'name code isActive');

    if (!profile) {
      return {
        profile: null,
        supervisor: null,
        expertiseCount: 0,
        publicationsCount: 0,
        projectsCount: 0,
      };
    }

    const supervisor = await SupervisorProfile.findOne({
      teacherProfileId: profile._id,
      universityId: new Types.ObjectId(universityId),
    });

    const [expertiseCount, publicationsCount, projectsCount] = await Promise.all([
      ResearchExpertise.countDocuments({ teacherProfileId: profile._id }),
      ResearchPublication.countDocuments({ teacherProfileId: profile._id }),
      ResearchProject.countDocuments({ teacherProfileId: profile._id }),
    ]);

    return {
      profile,
      supervisor,
      expertiseCount,
      publicationsCount,
      projectsCount,
    };
  }

  public static async createProfile(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<ITeacherProfile> {
    const existingProfile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (existingProfile) {
      throw new AppError('Teacher profile already exists for this account', 409, 'PROFILE_EXISTS');
    }

    // Verify Department
    const department = await Department.findOne({
      _id: new Types.ObjectId(payload.departmentId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!department) {
      throw new AppError('Department does not belong to your university or does not exist', 404, 'DEPT_NOT_FOUND');
    }

    if (!department.isActive) {
      throw new AppError('Selected department is inactive', 400, 'DEPT_INACTIVE');
    }

    // Check Employee ID uniqueness within university
    const employeeIdUpper = payload.employeeId.trim().toUpperCase();
    const duplicateEmpId = await TeacherProfile.findOne({
      universityId: new Types.ObjectId(universityId),
      employeeId: employeeIdUpper,
    });

    if (duplicateEmpId) {
      throw new AppError(`Employee ID "${employeeIdUpper}" is already in use at this university`, 409, 'DUPLICATE_EMPLOYEE_ID');
    }

    const profile = await TeacherProfile.create({
      ...payload,
      employeeId: employeeIdUpper,
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      departmentId: department._id,
      verificationStatus: VerificationStatus.PENDING,
    });

    // Auto-initialize SupervisorProfile
    await SupervisorProfile.create({
      universityId: new Types.ObjectId(universityId),
      teacherProfileId: profile._id,
      userId: new Types.ObjectId(userId),
      departmentId: department._id,
      isAvailableForSupervision: true,
      supervisionAreas: [],
      maximumSupervisionCapacity: 5,
      currentSupervisionLoad: 0,
      preferredResearchTopics: [],
      supervisorStatus: VerificationStatus.PENDING,
      isActive: true,
    });

    return profile;
  }

  public static async updateMyProfile(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<ITeacherProfile> {
    const profile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!profile) {
      throw new AppError('Teacher profile not found. Please create your profile first.', 404, 'PROFILE_NOT_FOUND');
    }

    // If departmentId is changed, validate it
    if (payload.departmentId && payload.departmentId !== profile.departmentId.toString()) {
      const department = await Department.findOne({
        _id: new Types.ObjectId(payload.departmentId),
        universityId: new Types.ObjectId(universityId),
      });

      if (!department || !department.isActive) {
        throw new AppError('Department is invalid or inactive', 400, 'INVALID_DEPARTMENT');
      }

      profile.departmentId = department._id;

      // Sync supervisor profile department
      await SupervisorProfile.updateOne(
        { teacherProfileId: profile._id },
        { departmentId: department._id }
      );
    }

    // Explicitly exclude security fields from caller update
    delete payload.verificationStatus;
    delete payload.verifiedBy;
    delete payload.verifiedAt;
    delete payload.verificationNotes;
    delete payload.employeeId;
    delete payload.userId;
    delete payload.universityId;

    Object.assign(profile, payload);
    await profile.save();

    return profile;
  }

  public static async getProfileById(
    profileIdOrUserId: string,
    requestingUniversityId: string,
    callerRole: string
  ): Promise<any> {
    const isObjectId = Types.ObjectId.isValid(profileIdOrUserId);
    if (!isObjectId) {
      throw new AppError('Invalid profile or user ID format', 400, 'INVALID_ID');
    }

    const objectId = new Types.ObjectId(profileIdOrUserId);
    const profile = await TeacherProfile.findOne({
      $or: [{ _id: objectId }, { userId: objectId }],
      universityId: new Types.ObjectId(requestingUniversityId),
    })
      .populate('userId', 'firstName lastName email identifier')
      .populate('departmentId', 'name code isActive');

    if (!profile) {
      throw new AppError('Teacher profile not found or does not belong to your university', 404, 'PROFILE_NOT_FOUND');
    }

    // Fetch related records
    const [expertise, publications, projects, supervisor] = await Promise.all([
      ResearchExpertise.find({ teacherProfileId: profile._id }),
      ResearchPublication.find({
        teacherProfileId: profile._id,
        ...(callerRole === UserRole.STUDENT ? { verificationStatus: VerificationStatus.VERIFIED } : {}),
      }).sort({ publicationYear: -1 }),
      ResearchProject.find({ teacherProfileId: profile._id }).sort({ startDate: -1 }),
      SupervisorProfile.findOne({ teacherProfileId: profile._id }),
    ]);

    const result = profile.toJSON();

    // Privacy Guard: If viewed by student, protect private contact details
    if (callerRole === UserRole.STUDENT) {
      if (profile.profileVisibility === ProfileVisibility.PRIVATE) {
        throw new AppError('This faculty profile is private', 403, 'PROFILE_PRIVATE');
      }
      delete result.contactNumber;
      delete result.officeLocation;
    }

    return {
      ...result,
      expertise,
      publications,
      projects,
      supervisor,
    };
  }

  public static async listProfiles(
    universityId: string,
    filters: {
      departmentId?: string;
      verificationStatus?: string;
      search?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ profiles: any[]; meta: any }> {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (filters.departmentId) {
      query.departmentId = new Types.ObjectId(filters.departmentId);
    }

    if (filters.verificationStatus) {
      query.verificationStatus = filters.verificationStatus;
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { designation: searchRegex },
        { employeeId: searchRegex },
      ];
    }

    const [profiles, total] = await Promise.all([
      TeacherProfile.find(query)
        .populate('userId', 'firstName lastName email identifier')
        .populate('departmentId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      TeacherProfile.countDocuments(query),
    ]);

    return {
      profiles,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public static async adminVerifyProfile(
    profileId: string,
    adminUserId: string,
    adminUniversityId: string,
    verificationStatus: VerificationStatus,
    verificationNotes?: string
  ): Promise<ITeacherProfile> {
    const profile = await TeacherProfile.findOne({
      _id: new Types.ObjectId(profileId),
      universityId: new Types.ObjectId(adminUniversityId),
    });

    if (!profile) {
      throw new AppError('Teacher profile not found in your university', 404, 'PROFILE_NOT_FOUND');
    }

    profile.verificationStatus = verificationStatus;
    profile.verificationNotes = verificationNotes || '';
    profile.verifiedBy = new Types.ObjectId(adminUserId);
    profile.verifiedAt = new Date();

    await profile.save();

    // Also update supervisor status accordingly
    await SupervisorProfile.updateOne(
      { teacherProfileId: profile._id },
      {
        supervisorStatus: verificationStatus,
        verificationNotes: verificationNotes || '',
        verifiedBy: new Types.ObjectId(adminUserId),
        verifiedAt: new Date(),
      }
    );

    return profile;
  }
}
