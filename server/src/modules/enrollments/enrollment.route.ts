import { Router } from 'express';
import { EnrollmentController } from './enrollment.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { createEnrollmentSchema, updateEnrollmentStatusSchema } from './enrollment.validator.js';

const router = Router();

// Student enrolls in a course (Student only)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  validateRequest(createEnrollmentSchema),
  EnrollmentController.enrollStudent
);

// Student gets their own enrollments (Student only)
router.get(
  '/my',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  EnrollmentController.getMyEnrollments
);

// Teacher or Admin gets enrollments for a course
router.get(
  '/course/:courseId',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  EnrollmentController.getCourseEnrollments
);

// Student drops enrollment (Student only)
router.patch(
  '/:id/drop',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  EnrollmentController.dropEnrollment
);

// Admin updates enrollment status (Admin only)
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(updateEnrollmentStatusSchema),
  EnrollmentController.updateEnrollmentStatus
);

export const enrollmentRoutes = router;
