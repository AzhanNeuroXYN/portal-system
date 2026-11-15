import { Router } from 'express';
import { CalendarController } from './calendar.controller.js';
import { authenticateToken } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import {
  createCalendarEventSchema,
  updateCalendarEventSchema,
  queryCalendarEventsSchema,
  monthParamsSchema,
} from './calendar.validator.js';

const router = Router();

// Create calendar event / to-do
router.post(
  '/',
  authenticateToken,
  validateRequest(createCalendarEventSchema),
  CalendarController.createEvent
);
router.post(
  '/events',
  authenticateToken,
  validateRequest(createCalendarEventSchema),
  CalendarController.createEvent
);

// Get calendar events with optional filters
router.get(
  '/',
  authenticateToken,
  validateRequest({ query: queryCalendarEventsSchema }),
  CalendarController.getEvents
);
router.get(
  '/events',
  authenticateToken,
  validateRequest({ query: queryCalendarEventsSchema }),
  CalendarController.getEvents
);

// Month view calendar events endpoint
router.get(
  '/month/:year/:month',
  authenticateToken,
  validateRequest({ params: monthParamsSchema }),
  CalendarController.getEventsForMonth
);
router.get(
  '/events/month/:year/:month',
  authenticateToken,
  validateRequest({ params: monthParamsSchema }),
  CalendarController.getEventsForMonth
);

// Single event operations
router.get(
  '/events/:id',
  authenticateToken,
  CalendarController.getEventById
);
router.get(
  '/:id',
  authenticateToken,
  CalendarController.getEventById
);

router.patch(
  '/events/:id/toggle',
  authenticateToken,
  CalendarController.toggleCompletion
);
router.patch(
  '/:id/toggle',
  authenticateToken,
  CalendarController.toggleCompletion
);

router.patch(
  '/events/:id',
  authenticateToken,
  validateRequest(updateCalendarEventSchema),
  CalendarController.updateEvent
);
router.patch(
  '/:id',
  authenticateToken,
  validateRequest(updateCalendarEventSchema),
  CalendarController.updateEvent
);

router.delete(
  '/events/:id',
  authenticateToken,
  CalendarController.deleteEvent
);
router.delete(
  '/:id',
  authenticateToken,
  CalendarController.deleteEvent
);

export default router;
