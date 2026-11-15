import { Router } from 'express';
import { FeeController } from './fee.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { createFeeStructureSchema, updateFeeStructureSchema } from './fee.validator.js';

const router = Router();

// Create fee structure (Admin only)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(createFeeStructureSchema),
  FeeController.createFeeStructure
);

// List fee structures (Admin, Teacher, or Student)
router.get(
  '/',
  authenticateToken,
  FeeController.listFeeStructures
);

// Get single fee structure
router.get(
  '/:id',
  authenticateToken,
  FeeController.getFeeStructureById
);

// Update fee structure (Admin only)
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(updateFeeStructureSchema),
  FeeController.updateFeeStructure
);

// Delete fee structure (Admin only)
router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  FeeController.deleteFeeStructure
);

export default router;
