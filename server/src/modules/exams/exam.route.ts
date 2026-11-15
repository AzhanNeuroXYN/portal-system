import { Router } from 'express';
import { ExamController } from './exam.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { createExamSchema, updateExamSchema } from './exam.validator.js';

const router = Router();

// Schedule examination (Teacher or Admin)
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(createExamSchema),
  ExamController.createExam
);

// Get all exams for a course (Student if enrolled, Teacher if assigned, Admin)
router.get(
  '/course/:courseId',
  authenticateToken,
  ExamController.getExamsByCourse
);

// Get single exam details
router.get(
  '/:id',
  authenticateToken,
  ExamController.getExamById
);

// Update exam (Teacher or Admin)
router.patch(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  validateRequest(updateExamSchema),
  ExamController.updateExam
);

// Delete exam (Teacher or Admin)
router.delete(
  '/:id',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  ExamController.deleteExam
);

export const examRoutes = router;
