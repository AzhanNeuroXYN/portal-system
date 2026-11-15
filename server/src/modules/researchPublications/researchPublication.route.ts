import { Router } from 'express';
import { ResearchPublicationController } from './researchPublication.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  createResearchPublicationSchema,
  updateResearchPublicationSchema,
  adminVerifyPublicationSchema,
} from './researchPublication.validator.js';

const router = Router();

router.get(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  ResearchPublicationController.getMine
);

router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(createResearchPublicationSchema),
  ResearchPublicationController.create
);

router.patch(
  '/:id/submit',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  ResearchPublicationController.submitForReview
);

router.patch(
  '/:id/verify',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(adminVerifyPublicationSchema),
  ResearchPublicationController.adminVerify
);

router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateResearchPublicationSchema),
  ResearchPublicationController.update
);

router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  ResearchPublicationController.delete
);

router.get('/', authenticateToken, ResearchPublicationController.list);

export const researchPublicationRoutes = router;
