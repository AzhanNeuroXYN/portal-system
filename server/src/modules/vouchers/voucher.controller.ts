import { Request, Response, NextFunction } from 'express';
import { VoucherService } from './voucher.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class VoucherController {
  public static async generateVouchers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await VoucherService.generateVouchers(universityId, req.body);
      ApiResponse.created(
        res,
        `Fee vouchers generated successfully: ${result.generatedCount} issued, ${result.existingCount} already existed.`,
        result
      );
    } catch (error) {
      next(error);
    }
  }

  public static async recordPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const voucher = await VoucherService.recordPayment(universityId, req.params.id, req.body);
      ApiResponse.success(res, 'Payment recorded successfully. Voucher marked as PAID.', { voucher });
    } catch (error) {
      next(error);
    }
  }

  public static async getStudentLedger(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const result = await VoucherService.getStudentLedger(universityId, studentId);
      ApiResponse.success(res, 'Student fee ledger retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async listVouchers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await VoucherService.listVouchers(universityId, req.query as any);
      ApiResponse.success(res, 'Fee vouchers retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getVoucherById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const voucher = await VoucherService.getVoucherById(universityId, req.params.id);
      ApiResponse.success(res, 'Fee voucher details retrieved successfully', { voucher });
    } catch (error) {
      next(error);
    }
  }
}
