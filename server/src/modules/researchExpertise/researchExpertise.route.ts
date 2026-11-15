import { Router } from 'express';
import { ResearchExpertiseController } from './researchExpertise.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  createResearchExpertiseSchema,
  updateResearchExpertiseSchema,
} from './researchExpertise.validator.js';

const router = Router();

router.get(
  '/me',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  ResearchExpertiseController.getMyExpertise
);

router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(createResearchExpertiseSchema),
  ResearchExpertiseController.addExpertise
);

router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateResearchExpertiseSchema),
  ResearchExpertiseController.updateExpertise
);

router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  ResearchExpertiseController.deleteExpertise
);

router.get('/', authenticateToken, ResearchExpertiseController.listExpertise);

export const researchExpertiseRoutes = router;
