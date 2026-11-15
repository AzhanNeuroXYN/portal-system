import { Router } from 'express';
import { ProgramController } from './program.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import {
  createProgramSchema,
  updateProgramSchema,
  toggleProgramStatusSchema,
} from './program.validator.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// GET /api/v1/programs - Authenticated users can list programs within their university
router.get('/', authenticateToken, ProgramController.getAll);

// GET /api/v1/programs/:id - Authenticated users can view program details
router.get('/:id', authenticateToken, ProgramController.getById);

// POST /api/v1/programs - Only ADMIN can create programs
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: createProgramSchema }),
  ProgramController.create
);

// PATCH /api/v1/programs/:id - Only ADMIN can update programs
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: updateProgramSchema }),
  ProgramController.update
);

// PATCH /api/v1/programs/:id/status - Only ADMIN can toggle program status
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: toggleProgramStatusSchema }),
  ProgramController.toggleStatus
);

export const programRoutes = router;
