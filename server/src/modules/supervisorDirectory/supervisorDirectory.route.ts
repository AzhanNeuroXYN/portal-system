import { Router } from 'express';
import { SupervisorDirectoryController } from './supervisorDirectory.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  updateSupervisorAvailabilitySchema,
  adminVerifySupervisorSchema,
} from './supervisorDirectory.validator.js';

const router = Router();

router.get(
  '/me/availability',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  SupervisorDirectoryController.getMyProfile
);

router.patch(
  '/me/availability',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(updateSupervisorAvailabilitySchema),
  SupervisorDirectoryController.updateMyAvailability
);

router.patch(
  '/:id/verification',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(adminVerifySupervisorSchema),
  SupervisorDirectoryController.adminVerifySupervisor
);

router.get('/', authenticateToken, SupervisorDirectoryController.listSupervisors);
router.get('/:id', authenticateToken, SupervisorDirectoryController.getSupervisorDetails);

export const supervisorDirectoryRoutes = router;
