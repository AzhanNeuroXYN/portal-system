import { Router } from 'express';
import { JobController } from './job.controller.js';
import { authenticateToken } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { createJobPostingSchema, queryJobsSchema } from './job.validator.js';

const router = Router();

// Post a new job (Authenticated: Admin, Teacher, Student/Alumni)
router.post(
  '/',
  authenticateToken,
  validateRequest(createJobPostingSchema),
  JobController.createJob
);

// List active job postings
router.get(
  '/',
  authenticateToken,
  validateRequest({ query: queryJobsSchema }),
  JobController.listJobs
);

// Get single job details
router.get(
  '/:id',
  authenticateToken,
  JobController.getJobById
);

// Close a job posting
router.patch(
  '/:id/close',
  authenticateToken,
  JobController.closeJob
);

// Delete a job posting
router.delete(
  '/:id',
  authenticateToken,
  JobController.deleteJob
);

export default router;
