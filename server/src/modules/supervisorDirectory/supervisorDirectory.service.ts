import { Types } from 'mongoose';
import { SupervisorProfile, ISupervisorProfile } from '../../models/SupervisorProfile.js';
import { TeacherProfile } from '../../models/TeacherProfile.js';
import { ResearchExpertise } from '../../models/ResearchExpertise.js';
import { ResearchPublication } from '../../models/ResearchPublication.js';
import { ResearchProject } from '../../models/ResearchProject.js';
import { AppError } from '../../utils/AppError.js';
import { VerificationStatus, ProfileVisibility } from '../../constants/teacher.js';
import { UserRole } from '../../constants/roles.js';

export class SupervisorDirectoryService {
  public static async getMySupervisorProfile(
    userId: string,
    universityId: string
  ): Promise<ISupervisorProfile> {
    let profile = await SupervisorProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    }).populate('departmentId', 'name code');

    if (!profile) {
      // Look up TeacherProfile to link
      const teacher = await TeacherProfile.findOne({
        userId: new Types.ObjectId(userId),
        universityId: new Types.ObjectId(universityId),
      });

      if (!teacher) {
        throw new AppError('Teacher profile required before configuring supervision settings', 400, 'PROFILE_REQUIRED');
      }

      profile = await SupervisorProfile.create({
        universityId: new Types.ObjectId(universityId),
        teacherProfileId: teacher._id,
        userId: new Types.ObjectId(userId),
        departmentId: teacher.departmentId,
        isAvailableForSupervision: true,
        supervisionAreas: [],
        maximumSupervisionCapacity: 5,
        currentSupervisionLoad: 0,
        preferredResearchTopics: [],
        supervisorStatus: VerificationStatus.VERIFIED,
        isActive: true,
      });
    }

    return profile;
  }

  public static async updateMyAvailability(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<ISupervisorProfile> {
    let profile = await SupervisorProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!profile) {
      const teacher = await TeacherProfile.findOne({
        userId: new Types.ObjectId(userId),
        universityId: new Types.ObjectId(universityId),
      });

      if (!teacher) {
        throw new AppError('Teacher profile required before configuring supervisor availability', 400, 'PROFILE_REQUIRED');
      }

      profile = await SupervisorProfile.create({
        universityId: new Types.ObjectId(universityId),
        teacherProfileId: teacher._id,
        userId: new Types.ObjectId(userId),
        departmentId: teacher.departmentId,
        isAvailableForSupervision: true,
        supervisionAreas: [],
        maximumSupervisionCapacity: 5,
        currentSupervisionLoad: 0,
        preferredResearchTopics: [],
        supervisorStatus: VerificationStatus.VERIFIED,
        isActive: true,
      });
    }

    // Protect administrative status from teacher self-modification
    delete payload.supervisorStatus;
    delete payload.isActive;
    delete payload.currentSupervisionLoad;
    delete payload.verifiedBy;
    delete payload.verifiedAt;
    delete payload.verificationNotes;

    Object.assign(profile, payload);
    await profile.save();

    return profile;
  }

  public static async getSupervisorDetails(
    idOrTeacherId: string,
    universityId: string,
    callerRole: string
  ): Promise<any> {
    const isObjectId = Types.ObjectId.isValid(idOrTeacherId);
    if (!isObjectId) {
      throw new AppError('Invalid supervisor or teacher ID format', 400, 'INVALID_ID');
    }

    const objectId = new Types.ObjectId(idOrTeacherId);
    const supervisor = await SupervisorProfile.findOne({
      $or: [{ _id: objectId }, { teacherProfileId: objectId }, { userId: objectId }],
      universityId: new Types.ObjectId(universityId),
    })
      .populate('userId', 'firstName lastName email identifier')
      .populate('departmentId', 'name code')
      .populate('teacherProfileId');

    if (!supervisor) {
      throw new AppError('Supervisor profile not found in your university', 404, 'NOT_FOUND');
    }

    const teacher = supervisor.teacherProfileId as any;

    if (callerRole === UserRole.STUDENT && teacher && teacher.profileVisibility === ProfileVisibility.PRIVATE) {
      throw new AppError('This faculty profile is private', 403, 'PROFILE_PRIVATE');
    }

    // Fetch related verified publications, expertise, and ongoing projects
    const [expertise, publications, ongoingProjects] = await Promise.all([
      ResearchExpertise.find({ teacherProfileId: supervisor.teacherProfileId }),
      ResearchPublication.find({
        teacherProfileId: supervisor.teacherProfileId,
        verificationStatus: VerificationStatus.VERIFIED,
      }).sort({ publicationYear: -1 }),
      ResearchProject.find({
        teacherProfileId: supervisor.teacherProfileId,
        status: 'ONGOING',
      }),
    ]);

    const result = supervisor.toJSON() as Record<string, any>;

    if (callerRole === UserRole.STUDENT && result.teacherProfileId && typeof result.teacherProfileId === 'object') {
      delete result.teacherProfileId.contactNumber;
      delete result.teacherProfileId.officeLocation;
    }

    return {
      ...result,
      expertise,
      publications,
      ongoingProjects,
      availableSlots: Math.max(0, supervisor.maximumSupervisionCapacity - supervisor.currentSupervisionLoad),
    };
  }

  public static async listSupervisors(
    universityId: string,
    callerRole: string,
    filters: {
      departmentId?: string;
      degreeLevel?: string;
      isAvailable?: boolean;
      search?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ supervisors: any[]; meta: any }> {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query: any = {
      universityId: new Types.ObjectId(universityId),
    };

    // By default, student and teacher directories only show active and verified supervisors
    if (callerRole !== UserRole.ADMIN) {
      query.isActive = true;
      query.supervisorStatus = VerificationStatus.VERIFIED;
    }

    if (filters.departmentId) {
      query.departmentId = new Types.ObjectId(filters.departmentId);
    }

    if (filters.isAvailable !== undefined) {
      query.isAvailableForSupervision = filters.isAvailable;
    }

    if (filters.degreeLevel) {
      query.eligibleDegreeLevels = filters.degreeLevel;
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { supervisionAreas: searchRegex },
        { preferredResearchTopics: searchRegex },
      ];
    }

    const [supervisors, total] = await Promise.all([
      SupervisorProfile.find(query)
        .populate('userId', 'firstName lastName email identifier')
        .populate('departmentId', 'name code')
        .populate({
          path: 'teacherProfileId',
          select: 'designation employeeId professionalSummary academicQualifications profileVisibility profilePhoto yearsOfExperience',
        })
        .sort({ isAvailableForSupervision: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      SupervisorProfile.countDocuments(query),
    ]);

    // Enhance each supervisor with availableSlots and verified publications count
    const enhancedSupervisors = await Promise.all(
      supervisors.map(async (sup) => {
        const supObj = sup.toJSON() as Record<string, any>;
        const [verifiedPubsCount, expertiseList] = await Promise.all([
          ResearchPublication.countDocuments({
            teacherProfileId: sup.teacherProfileId,
            verificationStatus: VerificationStatus.VERIFIED,
          }),
          ResearchExpertise.find({
            teacherProfileId: sup.teacherProfileId,
          }).select('expertiseName category proficiencyLevel'),
        ]);

        supObj.verifiedPublicationsCount = verifiedPubsCount;
        supObj.expertise = expertiseList;
        supObj.availableSlots = Math.max(0, sup.maximumSupervisionCapacity - sup.currentSupervisionLoad);

        // Privacy filter for students
        if (callerRole === UserRole.STUDENT && supObj.teacherProfileId && typeof supObj.teacherProfileId === 'object') {
          delete supObj.teacherProfileId.contactNumber;
        }

        return supObj;
      })
    );

    return {
      supervisors: enhancedSupervisors,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public static async adminVerifySupervisor(
    id: string,
    adminUserId: string,
    adminUniversityId: string,
    payload: {
      supervisorStatus?: VerificationStatus;
      isActive?: boolean;
      verificationNotes?: string;
    }
  ): Promise<ISupervisorProfile> {
    const supervisor = await SupervisorProfile.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(adminUniversityId),
    });

    if (!supervisor) {
      throw new AppError('Supervisor record not found in your university', 404, 'NOT_FOUND');
    }

    if (payload.supervisorStatus !== undefined) {
      supervisor.supervisorStatus = payload.supervisorStatus;
    }

    if (payload.isActive !== undefined) {
      supervisor.isActive = payload.isActive;
    }

    if (payload.verificationNotes !== undefined) {
      supervisor.verificationNotes = payload.verificationNotes;
    }

    supervisor.verifiedBy = new Types.ObjectId(adminUserId);
    supervisor.verifiedAt = new Date();

    await supervisor.save();
    return supervisor;
  }
}
