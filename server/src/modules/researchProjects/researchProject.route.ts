import { Router } from 'express';
import { ResearchProjectController } from './researchProject.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  createResearchProjectSchema,
  updateResearchProjectSchema,
  updateProjectStatusSchema,
  adminVerifyProjectSchema,
} from './researchProject.validator.js';

const router = Router();

router.get(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  ResearchProjectController.getMine
);

router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(createResearchProjectSchema),
  ResearchProjectController.create
);

router.patch(
  '/:id/status',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateProjectStatusSchema),
  ResearchProjectController.updateStatus
);

router.patch(
  '/:id/verify',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(adminVerifyProjectSchema),
  ResearchProjectController.adminVerify
);

router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateResearchProjectSchema),
  ResearchProjectController.update
);

router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  ResearchProjectController.delete
);

router.get('/', authenticateToken, ResearchProjectController.list);

export const researchProjectRoutes = router;
