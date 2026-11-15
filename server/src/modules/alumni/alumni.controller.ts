import { Request, Response, NextFunction } from 'express';
import { AlumniService } from './alumni.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class AlumniController {
  public static async upsertProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const profile = await AlumniService.upsertProfile(universityId, studentId, req.body);
      ApiResponse.success(res, 'Alumni profile saved successfully', { profile });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const profile = await AlumniService.getMyProfile(universityId, studentId);
      ApiResponse.success(res, 'Personal alumni profile retrieved', { profile });
    } catch (error) {
      next(error);
    }
  }

  public static async listPublicDirectory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await AlumniService.listPublicDirectory(universityId, req.query as any);
      ApiResponse.success(res, 'Alumni directory retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getAlumniById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const profile = await AlumniService.getAlumniById(universityId, req.params.id);
      ApiResponse.success(res, 'Alumni profile details retrieved', { profile });
    } catch (error) {
      next(error);
    }
  }
}
