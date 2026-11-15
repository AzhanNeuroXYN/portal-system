import { Router } from 'express';
import { HelpDeskController } from './helpdesk.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import {
  chatMessageSchema,
  createTicketSchema,
  updateTicketSchema,
  queryTicketsSchema,
  createFAQSchema,
} from './helpdesk.validator.js';

const router = Router();

// AI Chatbot endpoint
router.post(
  '/chat',
  authenticateToken,
  validateRequest(chatMessageSchema),
  HelpDeskController.chat
);

// Support tickets - User creation and personal list
router.post(
  '/tickets',
  authenticateToken,
  validateRequest(createTicketSchema),
  HelpDeskController.createTicket
);

router.get(
  '/tickets/my',
  authenticateToken,
  HelpDeskController.getMyTickets
);

// Admin ticket management
router.get(
  '/tickets',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ query: queryTicketsSchema }),
  HelpDeskController.getAllTickets
);

router.get(
  '/tickets/:id',
  authenticateToken,
  HelpDeskController.getTicketById
);

router.patch(
  '/tickets/:id',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(updateTicketSchema),
  HelpDeskController.updateTicket
);

// FAQs endpoints
router.get(
  '/faqs',
  authenticateToken,
  HelpDeskController.listFAQs
);

router.post(
  '/faqs',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(createFAQSchema),
  HelpDeskController.createFAQ
);

export default router;
