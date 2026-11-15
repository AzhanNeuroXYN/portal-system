import { Router } from 'express';
import { VoucherController } from './voucher.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { generateVouchersSchema, recordPaymentSchema } from './voucher.validator.js';

const router = Router();

// Student's personal fee ledger and unpaid challans
router.get(
  '/my',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  VoucherController.getStudentLedger
);

// Bulk generate vouchers for a program & semester (Admin only)
router.post(
  '/generate',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(generateVouchersSchema),
  VoucherController.generateVouchers
);

// Accounts Admin records payment and marks voucher as PAID
router.patch(
  '/:id/pay',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(recordPaymentSchema),
  VoucherController.recordPayment
);

// List/filter vouchers (Admin only)
router.get(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  VoucherController.listVouchers
);

// Get single voucher details
router.get(
  '/:id',
  authenticateToken,
  VoucherController.getVoucherById
);

export default router;
