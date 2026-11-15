import { Router } from 'express';
import { ProposalController } from './proposal.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  submitProposalSchema,
  reviewProposalSchema,
  proposalQuerySchema,
} from './proposal.validator.js';

const router = Router();

// Student Endpoints
router.post(
  '/',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  validateRequest(submitProposalSchema),
  ProposalController.submitProposal
);

router.get(
  '/me',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  ProposalController.getMyProposals
);

router.patch(
  '/:id/withdraw',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  ProposalController.withdrawProposal
);

// Teacher Endpoints
router.get(
  '/received',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest({ query: proposalQuerySchema }),
  ProposalController.getReceivedProposals
);

router.patch(
  '/:id/review',
  authenticateToken,
  requireRole([UserRole.TEACHER]),
  validateRequest(reviewProposalSchema),
  ProposalController.reviewProposal
);

// Admin Endpoints
router.get(
  '/admin',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ query: proposalQuerySchema }),
  ProposalController.getAdminProposals
);

// Authorized Completion Workflow (Admin or assigned Teacher)
router.patch(
  '/:id/complete',
  authenticateToken,
  requireRole([UserRole.ADMIN, UserRole.TEACHER]),
  ProposalController.completeProposal
);

// Single Proposal View (Self, Assigned Teacher, or University Admin)
router.get('/:id', authenticateToken, ProposalController.getProposalById);

export const proposalRoutes = router;
