import { Request, Response } from 'express';
import { ProgramService } from './program.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { DegreeLevel } from '../../models/Program.js';

export class ProgramController {
  public static async create(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const program = await ProgramService.createProgram(
        req.user.universityId,
        req.body
      );

      ApiResponse.created(res, 'Degree program created successfully', { program });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create program';
      ApiResponse.badRequest(res, message, undefined, 'PROGRAM_CREATE_FAILED');
    }
  }

  public static async getAll(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const isActive =
        req.query.isActive !== undefined
          ? req.query.isActive === 'true'
          : undefined;

      const result = await ProgramService.getPrograms(req.user.universityId, {
        departmentId: req.query.departmentId as string,
        degreeLevel: req.query.degreeLevel as DegreeLevel,
        isActive,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      });

      ApiResponse.success(
        res,
        'Degree programs retrieved successfully',
        { programs: result.programs },
        200,
        result.meta
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch programs';
      ApiResponse.error(res, message, 500);
    }
  }

  public static async getById(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const program = await ProgramService.getProgramById(
        req.user.universityId,
        req.params.id
      );

      ApiResponse.success(res, 'Degree program details retrieved', { program });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Program not found';
      ApiResponse.notFound(res, message, 'PROGRAM_NOT_FOUND');
    }
  }

  public static async update(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const program = await ProgramService.updateProgram(
        req.user.universityId,
        req.params.id,
        req.body
      );

      ApiResponse.success(res, 'Degree program updated successfully', { program });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update program';
      ApiResponse.badRequest(res, message, undefined, 'PROGRAM_UPDATE_FAILED');
    }
  }

  public static async toggleStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const program = await ProgramService.toggleProgramStatus(
        req.user.universityId,
        req.params.id,
        req.body.isActive
      );

      const statusMsg = program.isActive ? 'activated' : 'deactivated';
      ApiResponse.success(res, `Degree program ${statusMsg} successfully`, { program });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle program status';
      ApiResponse.badRequest(res, message, undefined, 'PROGRAM_STATUS_TOGGLE_FAILED');
    }
  }
}
