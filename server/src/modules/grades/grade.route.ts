import { Router } from 'express';
import { GradeController } from './grade.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { UserRole } from '../../constants/roles.js';

const router = Router();

// Finalize course grades and calculate GPA (Teacher or Admin)
router.post(
  '/finalize/:courseId',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  GradeController.finalizeCourseGrades
);

// Student Semester Persistence (Save, Delete, List)
router.post(
  '/semesters',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.saveStudentSemester
);

router.delete(
  '/semesters/:semesterId',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.deleteStudentSemester
);

router.get(
  '/semesters',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.getStudentSemesters
);

// Get student academic transcript with SGPA and CGPA (Student only)
router.get(
  '/transcript/my',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.getMyTranscript
);

router.get(
  '/my-transcript',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.getMyTranscript
);

router.get(
  '/transcript',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  GradeController.getMyTranscript
);

// Get final grades for a course (Teacher or Admin)
router.get(
  '/course/:courseId',
  authenticateToken,
  requireRole([UserRole.TEACHER, UserRole.ADMIN]),
  GradeController.getCourseGrades
);

export const gradeRoutes = router;
