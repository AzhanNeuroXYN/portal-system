import { Request, Response } from 'express';
import { UniversityService } from './university.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class UniversityController {
  public static async getMyUniversity(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const { university, stats } = await UniversityService.getUniversityProfile(
        req.user.universityId
      );

      ApiResponse.success(res, 'University profile retrieved successfully', {
        university,
        stats,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to retrieve university';
      ApiResponse.notFound(res, message, 'UNIVERSITY_NOT_FOUND');
    }
  }

  public static async updateMyUniversity(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const updated = await UniversityService.updateUniversityProfile(
        req.user.universityId,
        req.body
      );

      ApiResponse.success(res, 'University profile updated successfully', {
        university: updated,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update university';
      ApiResponse.badRequest(res, message, undefined, 'UNIVERSITY_UPDATE_FAILED');
    }
  }
}
