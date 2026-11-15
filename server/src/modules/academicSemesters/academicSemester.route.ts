import { Router } from 'express';
import { AcademicSemesterController } from './academicSemester.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import {
  createAcademicSemesterSchema,
  updateAcademicSemesterSchema,
  updateSemesterStatusSchema,
} from './academicSemester.validator.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// GET /api/v1/academic-semesters - Authenticated users can list semesters within their university
router.get('/', authenticateToken, AcademicSemesterController.getAll);

// GET /api/v1/academic-semesters/:id - Authenticated users can view semester details
router.get('/:id', authenticateToken, AcademicSemesterController.getById);

// POST /api/v1/academic-semesters - Only ADMIN can create semesters
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: createAcademicSemesterSchema }),
  AcademicSemesterController.create
);

// PATCH /api/v1/academic-semesters/:id - Only ADMIN can update semesters
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: updateAcademicSemesterSchema }),
  AcademicSemesterController.update
);

// PATCH /api/v1/academic-semesters/:id/status - Only ADMIN can update semester status
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ body: updateSemesterStatusSchema }),
  AcademicSemesterController.updateStatus
);

export const academicSemesterRoutes = router;
