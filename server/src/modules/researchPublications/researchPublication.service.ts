import { Types } from 'mongoose';
import { ResearchPublication, IResearchPublication } from '../../models/ResearchPublication.js';
import { TeacherProfile } from '../../models/TeacherProfile.js';
import { AppError } from '../../utils/AppError.js';
import { VerificationStatus } from '../../constants/teacher.js';
import { UserRole } from '../../constants/roles.js';

export class ResearchPublicationService {
  public static async createPublication(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchPublication> {
    const profile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!profile) {
      throw new AppError('Teacher profile required before adding publications', 400, 'PROFILE_REQUIRED');
    }

    const trimmedTitle = payload.title.trim();

    // Check duplicate title for this teacher
    const duplicate = await ResearchPublication.findOne({
      teacherProfileId: profile._id,
      title: { $regex: new RegExp(`^${trimmedTitle}$`, 'i') },
    });

    if (duplicate) {
      throw new AppError(`A publication titled "${trimmedTitle}" is already listed on your profile`, 409, 'DUPLICATE_PUBLICATION');
    }

    const publication = await ResearchPublication.create({
      ...payload,
      title: trimmedTitle,
      teacherProfileId: profile._id,
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      verificationStatus: VerificationStatus.PENDING,
    });

    return publication;
  }

  public static async getMyPublications(
    userId: string,
    universityId: string
  ): Promise<IResearchPublication[]> {
    return ResearchPublication.find({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    }).sort({ publicationYear: -1, createdAt: -1 });
  }

  public static async updatePublication(
    id: string,
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchPublication> {
    const publication = await ResearchPublication.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!publication) {
      throw new AppError('Publication record not found', 404, 'NOT_FOUND');
    }

    if (publication.userId.toString() !== userId) {
      throw new AppError('You are not authorized to edit another faculty member\'s publication', 403, 'NOT_OWNER');
    }

    // Explicitly reject teacher setting verificationStatus
    delete payload.verificationStatus;
    delete payload.verifiedBy;
    delete payload.verifiedAt;
    delete payload.verificationNotes;

    if (payload.title) {
      const trimmedTitle = payload.title.trim();
      const duplicate = await ResearchPublication.findOne({
        _id: { $ne: publication._id },
        teacherProfileId: publication.teacherProfileId,
        title: { $regex: new RegExp(`^${trimmedTitle}$`, 'i') },
      });

      if (duplicate) {
        throw new AppError(`A publication titled "${trimmedTitle}" already exists`, 409, 'DUPLICATE_PUBLICATION');
      }
      payload.title = trimmedTitle;
    }

    // Modifications put verification back to PENDING for review
    publication.verificationStatus = VerificationStatus.PENDING;
    Object.assign(publication, payload);
    await publication.save();

    return publication;
  }

  public static async submitForVerification(
    id: string,
    userId: string,
    universityId: string
  ): Promise<IResearchPublication> {
    const publication = await ResearchPublication.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!publication) {
      throw new AppError('Publication record not found', 404, 'NOT_FOUND');
    }

    if (publication.userId.toString() !== userId) {
      throw new AppError('You are not authorized to submit this publication', 403, 'NOT_OWNER');
    }

    publication.verificationStatus = VerificationStatus.PENDING;
    publication.verificationNotes = 'Submitted by faculty member for administrator verification';
    await publication.save();

    return publication;
  }

  public static async adminVerifyPublication(
    id: string,
    adminUserId: string,
    adminUniversityId: string,
    verificationStatus: VerificationStatus,
    verificationNotes?: string
  ): Promise<IResearchPublication> {
    const publication = await ResearchPublication.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(adminUniversityId),
    });

    if (!publication) {
      throw new AppError('Publication record not found in your university', 404, 'NOT_FOUND');
    }

    publication.verificationStatus = verificationStatus;
    publication.verificationNotes = verificationNotes || '';
    publication.verifiedBy = new Types.ObjectId(adminUserId);
    publication.verifiedAt = new Date();

    await publication.save();
    return publication;
  }

  public static async deletePublication(
    id: string,
    userId: string,
    universityId: string,
    userRole: string
  ): Promise<void> {
    const publication = await ResearchPublication.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!publication) {
      throw new AppError('Publication record not found', 404, 'NOT_FOUND');
    }

    if (userRole !== UserRole.ADMIN && publication.userId.toString() !== userId) {
      throw new AppError('You are not authorized to delete this publication', 403, 'NOT_OWNER');
    }

    await ResearchPublication.deleteOne({ _id: publication._id });
  }

  public static async listPublications(
    universityId: string,
    callerRole: string,
    filters: {
      teacherProfileId?: string;
      publicationType?: string;
      verificationStatus?: string;
      search?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ publications: any[]; meta: any }> {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (callerRole === UserRole.STUDENT) {
      query.verificationStatus = VerificationStatus.VERIFIED;
    } else if (filters.verificationStatus) {
      query.verificationStatus = filters.verificationStatus;
    }

    if (filters.teacherProfileId) {
      query.teacherProfileId = new Types.ObjectId(filters.teacherProfileId);
    }

    if (filters.publicationType) {
      query.publicationType = filters.publicationType;
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { journalOrConference: searchRegex },
        { authors: searchRegex },
      ];
    }

    const [publications, total] = await Promise.all([
      ResearchPublication.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('teacherProfileId', 'designation employeeId departmentId')
        .sort({ publicationYear: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ResearchPublication.countDocuments(query),
    ]);

    return {
      publications,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}
