import { Types } from 'mongoose';
import { AlumniProfile, IAlumniProfile } from '../../models/AlumniProfile.js';
import { User } from '../../models/User.js';
import { UpsertAlumniProfileInput, QueryAlumniInput } from './alumni.validator.js';

export class AlumniService {
  /**
   * Create or update the authenticated student's alumni profile
   */
  static async upsertProfile(
    universityId: string,
    studentId: string,
    input: UpsertAlumniProfileInput
  ): Promise<IAlumniProfile> {
    const user = await User.findOne({
      _id: new Types.ObjectId(studentId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!user) {
      const error: any = new Error('Student account not found');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    let profile = await AlumniProfile.findOne({
      studentId: new Types.ObjectId(studentId),
      universityId: new Types.ObjectId(universityId),
    });

    if (profile) {
      profile.graduationYear = input.graduationYear;
      profile.degreeCompleted = input.degreeCompleted;
      profile.currentCompany = input.currentCompany;
      profile.currentRole = input.currentRole;
      profile.linkedInUrl = input.linkedInUrl || undefined;
      profile.isPublic = input.isPublic !== undefined ? input.isPublic : profile.isPublic;
      profile.bio = input.bio;
      profile.skills = input.skills || profile.skills;
      await profile.save();
    } else {
      profile = await AlumniProfile.create({
        studentId: new Types.ObjectId(studentId),
        universityId: new Types.ObjectId(universityId),
        graduationYear: input.graduationYear,
        degreeCompleted: input.degreeCompleted,
        currentCompany: input.currentCompany,
        currentRole: input.currentRole,
        linkedInUrl: input.linkedInUrl || undefined,
        isPublic: input.isPublic !== undefined ? input.isPublic : true,
        bio: input.bio,
        skills: input.skills || [],
      });
    }

    await profile.populate('studentId', 'firstName lastName email identifier');
    return profile;
  }

  /**
   * Get the authenticated student's personal alumni profile
   */
  static async getMyProfile(universityId: string, studentId: string): Promise<IAlumniProfile | null> {
    const profile = await AlumniProfile.findOne({
      studentId: new Types.ObjectId(studentId),
      universityId: new Types.ObjectId(universityId),
    }).populate('studentId', 'firstName lastName email identifier');

    return profile;
  }

  /**
   * List public alumni directory with search, company, and graduation year filters
   */
  static async listPublicDirectory(
    universityId: string,
    query: QueryAlumniInput
  ): Promise<{
    alumni: IAlumniProfile[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: any = {
      universityId: new Types.ObjectId(universityId),
      isPublic: true,
    };

    if (query.graduationYear) {
      filter.graduationYear = query.graduationYear;
    }

    if (query.company) {
      filter.currentCompany = new RegExp(query.company, 'i');
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [
        { currentCompany: searchRegex },
        { currentRole: searchRegex },
        { degreeCompleted: searchRegex },
        { skills: { $in: [searchRegex] } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [alumni, total] = await Promise.all([
      AlumniProfile.find(filter)
        .populate('studentId', 'firstName lastName email identifier')
        .sort({ graduationYear: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AlumniProfile.countDocuments(filter),
    ]);

    return {
      alumni,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get specific alumni profile by ID
   */
  static async getAlumniById(universityId: string, id: string): Promise<IAlumniProfile> {
    const profile = await AlumniProfile.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    }).populate('studentId', 'firstName lastName email identifier');

    if (!profile) {
      const error: any = new Error('Alumni profile not found');
      error.statusCode = 404;
      error.code = 'ALUMNI_NOT_FOUND';
      throw error;
    }

    return profile;
  }
}
