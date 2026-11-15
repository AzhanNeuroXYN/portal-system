import { Request, Response } from 'express';
import { DepartmentService } from './department.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class DepartmentController {
  public static async create(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const department = await DepartmentService.createDepartment(
        req.user.universityId,
        req.body
      );

      ApiResponse.created(res, 'Department created successfully', { department });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create department';
      ApiResponse.badRequest(res, message, undefined, 'DEPARTMENT_CREATE_FAILED');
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

      const result = await DepartmentService.getDepartments(req.user.universityId, {
        search: req.query.search as string,
        isActive,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      });

      ApiResponse.success(
        res,
        'Departments retrieved successfully',
        { departments: result.departments },
        200,
        result.meta
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch departments';
      ApiResponse.error(res, message, 500);
    }
  }

  public static async getById(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const department = await DepartmentService.getDepartmentById(
        req.user.universityId,
        req.params.id
      );

      ApiResponse.success(res, 'Department details retrieved', { department });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Department not found';
      ApiResponse.notFound(res, message, 'DEPARTMENT_NOT_FOUND');
    }
  }

  public static async update(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const department = await DepartmentService.updateDepartment(
        req.user.universityId,
        req.params.id,
        req.body
      );

      ApiResponse.success(res, 'Department updated successfully', { department });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update department';
      ApiResponse.badRequest(res, message, undefined, 'DEPARTMENT_UPDATE_FAILED');
    }
  }

  public static async toggleStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required', 'AUTH_REQUIRED');
        return;
      }

      const department = await DepartmentService.toggleDepartmentStatus(
        req.user.universityId,
        req.params.id,
        req.body.isActive
      );

      const statusMsg = department.isActive ? 'activated' : 'deactivated';
      ApiResponse.success(res, `Department ${statusMsg} successfully`, { department });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle department status';
      ApiResponse.badRequest(res, message, undefined, 'DEPARTMENT_STATUS_TOGGLE_FAILED');
    }
  }
}
