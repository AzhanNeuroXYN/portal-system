import { Request, Response, NextFunction } from 'express';
import { TeacherProfileService } from './teacherProfile.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class TeacherProfileController {
  public static async getMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const result = await TeacherProfileService.getMyProfile(userId, universityId);
      ApiResponse.success(res, 'Teacher profile retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async createProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const profile = await TeacherProfileService.createProfile(userId, universityId, req.body);
      ApiResponse.created(res, 'Teacher profile initialized successfully', { profile });
    } catch (error) {
      next(error);
    }
  }

  public static async updateMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const profile = await TeacherProfileService.updateMyProfile(userId, universityId, req.body);
      ApiResponse.success(res, 'Teacher profile updated successfully', { profile });
    } catch (error) {
      next(error);
    }
  }

  public static async getProfileById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const requestingUniversityId = req.user!.universityId;
      const callerRole = req.user!.role;
      const profile = await TeacherProfileService.getProfileById(
        req.params.id,
        requestingUniversityId,
        callerRole
      );
      ApiResponse.success(res, 'Teacher profile fetched successfully', { profile });
    } catch (error) {
      next(error);
    }
  }

  public static async listProfiles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const { departmentId, verificationStatus, search, page, limit } = req.query;
      const result = await TeacherProfileService.listProfiles(universityId, {
        departmentId: departmentId as string,
        verificationStatus: verificationStatus as string,
        search: search as string,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      ApiResponse.success(res, 'Teacher profiles list retrieved successfully', {
        profiles: result.profiles,
      }, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  public static async adminVerifyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminUserId = req.user!.userId;
      const adminUniversityId = req.user!.universityId;
      const { verificationStatus, verificationNotes } = req.body;
      const profile = await TeacherProfileService.adminVerifyProfile(
        req.params.id,
        adminUserId,
        adminUniversityId,
        verificationStatus,
        verificationNotes
      );
      ApiResponse.success(res, `Teacher profile marked as ${verificationStatus}`, { profile });
    } catch (error) {
      next(error);
    }
  }
}
