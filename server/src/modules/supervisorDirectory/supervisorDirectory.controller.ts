import { Request, Response, NextFunction } from 'express';
import { SupervisorDirectoryService } from './supervisorDirectory.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class SupervisorDirectoryController {
  public static async getMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const supervisor = await SupervisorDirectoryService.getMySupervisorProfile(userId, universityId);
      ApiResponse.success(res, 'Personal supervisor settings retrieved', { supervisor });
    } catch (error) {
      next(error);
    }
  }

  public static async updateMyAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const supervisor = await SupervisorDirectoryService.updateMyAvailability(
        userId,
        universityId,
        req.body
      );
      ApiResponse.success(res, 'Supervisor availability settings updated successfully', { supervisor });
    } catch (error) {
      next(error);
    }
  }

  public static async getSupervisorDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const callerRole = req.user!.role;
      const details = await SupervisorDirectoryService.getSupervisorDetails(
        req.params.id,
        universityId,
        callerRole
      );
      ApiResponse.success(res, 'Supervisor profile details retrieved', { supervisor: details });
    } catch (error) {
      next(error);
    }
  }

  public static async listSupervisors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const callerRole = req.user!.role;
      const { departmentId, degreeLevel, isAvailable, search, page, limit } = req.query;

      const isAvailBool =
        isAvailable !== undefined
          ? isAvailable === 'true' || isAvailable === '1'
          : undefined;

      const result = await SupervisorDirectoryService.listSupervisors(universityId, callerRole, {
        departmentId: departmentId as string,
        degreeLevel: degreeLevel as string,
        isAvailable: isAvailBool,
        search: search as string,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      ApiResponse.success(
        res,
        'Supervisor directory retrieved',
        { supervisors: result.supervisors },
        200,
        result.meta
      );
    } catch (error) {
      next(error);
    }
  }

  public static async adminVerifySupervisor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminUserId = req.user!.userId;
      const adminUniversityId = req.user!.universityId;
      const supervisor = await SupervisorDirectoryService.adminVerifySupervisor(
        req.params.id,
        adminUserId,
        adminUniversityId,
        req.body
      );
      ApiResponse.success(res, 'Supervisor eligibility and visibility updated', { supervisor });
    } catch (error) {
      next(error);
    }
  }
}
