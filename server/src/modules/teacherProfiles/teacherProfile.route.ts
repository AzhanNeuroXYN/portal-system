import { Router } from 'express';
import { TeacherProfileController } from './teacherProfile.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  createTeacherProfileSchema,
  updateTeacherProfileSchema,
  adminVerifyProfileSchema,
} from './teacherProfile.validator.js';

const router = Router();

// Teacher personal profile endpoints (TEACHER only)
router.get(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  TeacherProfileController.getMyProfile
);

router.post(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(createTeacherProfileSchema),
  TeacherProfileController.createProfile
);

router.patch(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateTeacherProfileSchema),
  TeacherProfileController.updateMyProfile
);

// Admin-only verification endpoint
router.patch(
  '/:id/verify',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(adminVerifyProfileSchema),
  TeacherProfileController.adminVerifyProfile
);

// General viewing within university (All authenticated roles)
router.get('/', authenticateToken, TeacherProfileController.listProfiles);
router.get('/:id', authenticateToken, TeacherProfileController.getProfileById);

export const teacherProfileRoutes = router;
