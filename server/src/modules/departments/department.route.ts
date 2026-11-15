import { Router } from 'express';
import { DepartmentController } from './department.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  toggleDepartmentStatusSchema,
} from './department.validator.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// GET /api/v1/departments - Authenticated users can list departments within their university
router.get('/', authenticateToken, DepartmentController.getAll);

// GET /api/v1/departments/:id - Authenticated users can view department details
router.get('/:id', authenticateToken, DepartmentController.getById);

// POST /api/v1/departments - Only ADMIN can create departments
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: createDepartmentSchema }),
  DepartmentController.create
);

// PATCH /api/v1/departments/:id - Only ADMIN can update departments
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: updateDepartmentSchema }),
  DepartmentController.update
);

// PATCH /api/v1/departments/:id/status - Only ADMIN can toggle department status
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: toggleDepartmentStatusSchema }),
  DepartmentController.toggleStatus
);

export const departmentRoutes = router;
