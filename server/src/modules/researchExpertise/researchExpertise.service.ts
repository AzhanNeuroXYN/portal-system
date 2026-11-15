import { Types } from 'mongoose';
import { ResearchExpertise, IResearchExpertise } from '../../models/ResearchExpertise.js';
import { TeacherProfile } from '../../models/TeacherProfile.js';
import { AppError } from '../../utils/AppError.js';

export class ResearchExpertiseService {
  public static async addExpertise(
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchExpertise> {
    const profile = await TeacherProfile.findOne({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!profile) {
      throw new AppError('Please initialize your teacher profile before adding research expertise', 400, 'PROFILE_REQUIRED');
    }

    const trimmedName = payload.expertiseName.trim();

    // Check duplicate expertise for this teacher (case-insensitive)
    const existing = await ResearchExpertise.findOne({
      teacherProfileId: profile._id,
      expertiseName: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
    });

    if (existing) {
      throw new AppError(`Expertise "${trimmedName}" has already been added to your profile`, 409, 'DUPLICATE_EXPERTISE');
    }

    const expertise = await ResearchExpertise.create({
      ...payload,
      expertiseName: trimmedName,
      category: payload.category.trim(),
      teacherProfileId: profile._id,
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    return expertise;
  }

  public static async getMyExpertise(
    userId: string,
    universityId: string
  ): Promise<IResearchExpertise[]> {
    return ResearchExpertise.find({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    }).sort({ createdAt: -1 });
  }

  public static async updateExpertise(
    id: string,
    userId: string,
    universityId: string,
    payload: any
  ): Promise<IResearchExpertise> {
    const expertise = await ResearchExpertise.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!expertise) {
      throw new AppError('Research expertise record not found', 404, 'NOT_FOUND');
    }

    // Ownership check
    if (expertise.userId.toString() !== userId) {
      throw new AppError('You are not authorized to update another faculty member\'s expertise', 403, 'NOT_OWNER');
    }

    if (payload.expertiseName) {
      const trimmedName = payload.expertiseName.trim();
      const duplicate = await ResearchExpertise.findOne({
        _id: { $ne: expertise._id },
        teacherProfileId: expertise.teacherProfileId,
        expertiseName: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
      });

      if (duplicate) {
        throw new AppError(`Expertise "${trimmedName}" already exists on your profile`, 409, 'DUPLICATE_EXPERTISE');
      }
      payload.expertiseName = trimmedName;
    }

    if (payload.category) {
      payload.category = payload.category.trim();
    }

    Object.assign(expertise, payload);
    await expertise.save();

    return expertise;
  }

  public static async deleteExpertise(
    id: string,
    userId: string,
    universityId: string
  ): Promise<void> {
    const expertise = await ResearchExpertise.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!expertise) {
      throw new AppError('Research expertise record not found', 404, 'NOT_FOUND');
    }

    // Ownership check
    if (expertise.userId.toString() !== userId) {
      throw new AppError('You are not authorized to delete another faculty member\'s expertise', 403, 'NOT_OWNER');
    }

    await ResearchExpertise.deleteOne({ _id: expertise._id });
  }

  public static async listExpertise(
    universityId: string,
    filters: { category?: string; search?: string }
  ): Promise<IResearchExpertise[]> {
    const query: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (filters.category) {
      query.category = { $regex: new RegExp(`^${filters.category.trim()}$`, 'i') };
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { expertiseName: searchRegex },
        { category: searchRegex },
        { researchKeywords: searchRegex },
      ];
    }

    return ResearchExpertise.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('teacherProfileId', 'designation employeeId departmentId')
      .sort({ expertiseName: 1 });
  }
}
