import { Router } from 'express';
import { CourseMaterialController } from './courseMaterial.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { createMaterialSchema, updateMaterialSchema } from './courseMaterial.validator.js';

const router = Router();

// Upload course material (Teacher or Admin)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(createMaterialSchema),
  CourseMaterialController.createMaterial
);

// Get all materials for a course (Student if enrolled, Teacher if assigned, Admin)
router.get(
  '/course/:courseId',
  authenticateToken,
  CourseMaterialController.getMaterialsByCourse
);

// Get single material
router.get(
  '/:id',
  authenticateToken,
  CourseMaterialController.getMaterialById
);

// Update material (Teacher or Admin)
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(updateMaterialSchema),
  CourseMaterialController.updateMaterial
);

// Delete material (Teacher or Admin)
router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  CourseMaterialController.deleteMaterial
);

export const courseMaterialRoutes = router;
