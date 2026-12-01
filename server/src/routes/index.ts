import { Router } from 'express';
import { healthRoutes } from './health.route.js';
import { authRoutes } from '../modules/auth/auth.route.js';
import { userRoutes } from '../modules/users/user.route.js';
import { universityRoutes } from '../modules/university/university.route.js';
import { departmentRoutes } from '../modules/departments/department.route.js';
import { programRoutes } from '../modules/programs/program.route.js';
import { academicSemesterRoutes } from '../modules/academicSemesters/academicSemester.route.js';
import { teacherProfileRoutes } from '../modules/teacherProfiles/teacherProfile.route.js';
import { researchExpertiseRoutes } from '../modules/researchExpertise/researchExpertise.route.js';
import { researchPublicationRoutes } from '../modules/researchPublications/researchPublication.route.js';
import { researchProjectRoutes } from '../modules/researchProjects/researchProject.route.js';
import { supervisorDirectoryRoutes } from '../modules/supervisorDirectory/supervisorDirectory.route.js';
import { proposalRoutes } from '../modules/proposals/proposal.route.js';
import { workspaceRoutes } from '../modules/workspaces/workspace.route.js';
import { courseRoutes } from '../modules/courses/course.route.js';
import { enrollmentRoutes } from '../modules/enrollments/enrollment.route.js';
import { courseMaterialRoutes } from '../modules/courseMaterials/courseMaterial.route.js';
import { examRoutes } from '../modules/exams/exam.route.js';
import { resultRoutes } from '../modules/results/result.route.js';
import { gradeRoutes } from '../modules/grades/grade.route.js';
import feeRoutes from '../modules/fees/fee.route.js';
import voucherRoutes from '../modules/vouchers/voucher.route.js';
import alumniRoutes from '../modules/alumni/alumni.route.js';
import jobRoutes from '../modules/jobs/job.route.js';
import calendarRoutes from '../modules/calendar/calendar.route.js';
import helpdeskRoutes from '../modules/helpdesk/helpdesk.route.js';
import analyticsRoutes from '../modules/analytics/analytics.route.js';

const router = Router();

// Health check endpoint
router.use('/', healthRoutes);

// Authentication & RBAC Module (Step 2)
router.use('/auth', authRoutes);
router.use('/users', userRoutes);

// University Organization & Academic Hierarchy (Step 3)
router.use('/university', universityRoutes);
router.use('/departments', departmentRoutes);
router.use('/programs', programRoutes);
router.use('/academic-semesters', academicSemesterRoutes);

// Teacher Expertise, Research Profiles & Supervisor Directory (Step 4)
router.use('/teacher-profiles', teacherProfileRoutes);
router.use('/research-expertise', researchExpertiseRoutes);
router.use('/research-publications', researchPublicationRoutes);
router.use('/research-projects', researchProjectRoutes);
router.use('/supervisors', supervisorDirectoryRoutes);

// AI Supervisor Selection Engine & FYP Proposal Lifecycle (Step 5)
router.use('/proposals', proposalRoutes);

// Project Workspace, Milestones & Meeting Scheduler (Step 6)
router.use('/workspaces', workspaceRoutes);

// Academic LMS, Course Enrollment & Study Materials (Step 7)
router.use('/courses', courseRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/course-materials', courseMaterialRoutes);

// Examinations, Grading System & CGPA Calculator (Step 8)
router.use('/exams', examRoutes);
router.use('/results', resultRoutes);
router.use('/grades', gradeRoutes);
router.use('/grading', gradeRoutes);

// Fee Management, Challan Generation & Accounts (Step 9)
router.use('/fees', feeRoutes);
router.use('/vouchers', voucherRoutes);

// To-Do Calendar & Deadlines (Step 10)
router.use('/calendar', calendarRoutes);

// AI University Chatbot & Help Desk (Step 11)
router.use('/helpdesk', helpdeskRoutes);

// Admin Analytics, Audit Logs & Reports (Step 12)
router.use('/analytics', analyticsRoutes);

// Alumni Portal & Job Board (Step 13)
router.use('/alumni', alumniRoutes);
router.use('/jobs', jobRoutes);

export const apiRouter = router;
