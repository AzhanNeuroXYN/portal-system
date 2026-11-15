import { Request, Response } from 'express';
import { AcademicSemesterService } from './academicSemester.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { SemesterStatus } from '../../models/AcademicSemester.js';

export class AcademicSemesterController {
  public static async create(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const semester = await AcademicSemesterService.createSemester(
        req.user.universityId,
        req.body
      );

      ApiResponse.created(res, 'Academic semester created successfully', { semester });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create semester';
      ApiResponse.badRequest(res, message, undefined, 'SEMESTER_CREATE_FAILED');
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

      const result = await AcademicSemesterService.getSemesters(req.user.universityId, {
        academicYear: req.query.academicYear as string,
        status: req.query.status as SemesterStatus,
        isActive,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      });

      ApiResponse.success(
        res,
        'Academic semesters retrieved successfully',
        { semesters: result.semesters },
        200,
        result.meta
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch semesters';
      ApiResponse.error(res, message, 500);
    }
  }

  public static async getById(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const semester = await AcademicSemesterService.getSemesterById(
        req.user.universityId,
        req.params.id
      );

      ApiResponse.success(res, 'Academic semester details retrieved', { semester });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Semester not found';
      ApiResponse.notFound(res, message, 'SEMESTER_NOT_FOUND');
    }
  }

  public static async update(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const semester = await AcademicSemesterService.updateSemester(
        req.user.universityId,
        req.params.id,
        req.body
      );

      ApiResponse.success(res, 'Academic semester updated successfully', { semester });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update semester';
      ApiResponse.badRequest(res, message, undefined, 'SEMESTER_UPDATE_FAILED');
    }
  }

  public static async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const semester = await AcademicSemesterService.updateSemesterStatus(
        req.user.universityId,
        req.params.id,
        req.body
      );

      ApiResponse.success(res, `Academic semester status set to ${semester.status}`, {
        semester,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update semester status';
      ApiResponse.badRequest(res, message, undefined, 'SEMESTER_STATUS_UPDATE_FAILED');
    }
  }
}
