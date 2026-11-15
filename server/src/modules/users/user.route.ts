import { Router } from 'express';
import { UserController } from './user.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// GET /api/v1/users - Admin lists users in their university with filters
router.get(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  UserController.listUsers
);

// GET /api/v1/users/:id - Admin gets user details
router.get(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  UserController.getUserById
);

// PATCH /api/v1/users/:id/approve - Admin approves user account
router.patch(
  '/:id/approve',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  UserController.approveUser
);

export const userRoutes = router;
export default userRoutes;
