import { Router } from 'express';
import { UniversityController } from './university.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { updateUniversitySchema } from './university.validator.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// GET /api/v1/university/me - Authenticated users can view their own university details and hierarchy stats
router.get('/me', authenticateToken, UniversityController.getMyUniversity);

// PATCH /api/v1/university/me - Only ADMIN can update their own university details
router.patch(
  '/me',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: updateUniversitySchema }),
  UniversityController.updateMyUniversity
);

export const universityRoutes = router;
