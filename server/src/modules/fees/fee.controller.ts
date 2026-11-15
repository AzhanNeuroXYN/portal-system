import { Request, Response, NextFunction } from 'express';
import { FeeService } from './fee.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class FeeController {
  public static async createFeeStructure(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const feeStructure = await FeeService.createFeeStructure(universityId, req.body);
      ApiResponse.created(res, 'Fee structure configured successfully', { feeStructure });
    } catch (error) {
      next(error);
    }
  }

  public static async listFeeStructures(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const feeStructures = await FeeService.listFeeStructures(universityId, req.query as any);
      ApiResponse.success(res, 'Fee structures retrieved successfully', { feeStructures });
    } catch (error) {
      next(error);
    }
  }

  public static async getFeeStructureById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const feeStructure = await FeeService.getFeeStructureById(universityId, req.params.id);
      ApiResponse.success(res, 'Fee structure retrieved successfully', { feeStructure });
    } catch (error) {
      next(error);
    }
  }

  public static async updateFeeStructure(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const feeStructure = await FeeService.updateFeeStructure(universityId, req.params.id, req.body);
      ApiResponse.success(res, 'Fee structure updated successfully', { feeStructure });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteFeeStructure(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      await FeeService.deleteFeeStructure(universityId, req.params.id);
      ApiResponse.success(res, 'Fee structure deleted successfully', null);
    } catch (error) {
      next(error);
    }
  }
}
