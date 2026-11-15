import { Router } from 'express';
import { CourseController } from './course.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { createCourseSchema, updateCourseSchema, queryCourseSchema } from './course.validator.js';

const router = Router();

// List courses (Authenticated - Student, Teacher, Admin)
router.get(
  '/',
  authenticateToken,
  validateRequest({ query: queryCourseSchema }),
  CourseController.listCourses
);

// Teacher assigned courses (Teacher only)
router.get(
  '/assigned',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  CourseController.getAssignedCourses
);

// Get single course (Authenticated)
router.get(
  '/:id',
  authenticateToken,
  CourseController.getCourseById
);

// Create course (Admin only)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(createCourseSchema),
  CourseController.createCourse
);

// Update course (Admin only)
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(updateCourseSchema),
  CourseController.updateCourse
);

// Delete course (Admin only)
router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  CourseController.deleteCourse
);

export const courseRoutes = router;
