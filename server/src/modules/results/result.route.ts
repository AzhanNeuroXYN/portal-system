import { Router } from 'express';
import { ResultController } from './result.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { saveResultSchema, batchSaveResultsSchema } from './result.validator.js';

const router = Router();

// Save single student result (Teacher or Admin)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(saveResultSchema),
  ResultController.saveResult
);

// Batch save multiple student results (Teacher or Admin)
router.post(
  '/batch',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(batchSaveResultsSchema),
  ResultController.batchSaveResults
);

// Get results for an exam (Teacher if assigned, Admin)
router.get(
  '/exam/:examId',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  ResultController.getResultsByExam
);

// Get my marks (Student only)
router.get(
  '/my',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  ResultController.getMyResults
);

export const resultRoutes = router;
