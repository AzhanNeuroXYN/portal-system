import { Router } from 'express';
import { AlumniController } from './alumni.controller.js';
import { authenticateToken } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { upsertAlumniProfileSchema, queryAlumniSchema } from './alumni.validator.js';

const router = Router();

// Public alumni directory for networking
router.get(
  '/',
  authenticateToken,
  validateRequest({ query: queryAlumniSchema }),
  AlumniController.listPublicDirectory
);

// Get authenticated user's personal alumni profile
router.get(
  '/my',
  authenticateToken,
  AlumniController.getMyProfile
);

// Create or update alumni profile
router.post(
  '/profile',
  authenticateToken,
  validateRequest(upsertAlumniProfileSchema),
  AlumniController.upsertProfile
);

// Get single alumni profile
router.get(
  '/:id',
  authenticateToken,
  AlumniController.getAlumniById
);

export default router;
