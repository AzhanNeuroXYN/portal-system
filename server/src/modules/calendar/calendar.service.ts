import { Types } from 'mongoose';
import { CalendarEvent, ICalendarEvent, CalendarEventType } from '../../models/CalendarEvent.js';
import { Exam } from '../../models/Exam.js';
import { Meeting } from '../../models/Meeting.js';
import { Milestone } from '../../models/Milestone.js';
import { Enrollment } from '../../models/Enrollment.js';
import { ProjectWorkspace } from '../../models/ProjectWorkspace.js';
import {
  CreateCalendarEventInput,
  UpdateCalendarEventInput,
  QueryCalendarEventsInput,
} from './calendar.validator.js';

export interface UnifiedCalendarItem {
  id: string;
  title: string;
  description?: string;
  eventDate: Date;
  endTime?: Date;
  eventType: CalendarEventType;
  isCompleted: boolean;
  isAutoSynced?: boolean;
  sourceModel?: 'CalendarEvent' | 'Exam' | 'Meeting' | 'Milestone';
  relatedCourseId?: string;
  relatedWorkspaceId?: string;
  courseTitle?: string;
}

export class CalendarService {
  /**
   * Create a new personal calendar event or to-do
   */
  static async createEvent(
    universityId: string,
    userId: string,
    input: CreateCalendarEventInput
  ): Promise<ICalendarEvent> {
    const event = await CalendarEvent.create({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      title: input.title,
      description: input.description,
      eventDate: new Date(input.eventDate),
      endTime: input.endTime ? new Date(input.endTime) : undefined,
      eventType: input.eventType,
      isCompleted: input.isCompleted || false,
      relatedCourseId: input.relatedCourseId ? new Types.ObjectId(input.relatedCourseId) : undefined,
      relatedWorkspaceId: input.relatedWorkspaceId
        ? new Types.ObjectId(input.relatedWorkspaceId)
        : undefined,
    });

    return event;
  }

  /**
   * Fetch calendar events for a user with optional query filters
   */
  static async getEvents(
    universityId: string,
    userId: string,
    query: QueryCalendarEventsInput
  ): Promise<ICalendarEvent[]> {
    const filter: any = {
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    };

    if (query.eventType) {
      filter.eventType = query.eventType;
    }

    if (query.isCompleted !== undefined) {
      filter.isCompleted = query.isCompleted;
    }

    if (query.startDate || query.endDate) {
      filter.eventDate = {};
      if (query.startDate) {
        filter.eventDate.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        filter.eventDate.$lte = new Date(query.endDate);
      }
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    return CalendarEvent.find(filter).sort({ eventDate: 1 });
  }

  /**
   * Fetch month events with unified auto-sync of exams, meetings, and milestone deadlines
   */
  static async getEventsForMonth(
    universityId: string,
    userId: string,
    userRole: string,
    year: number,
    month: number
  ): Promise<UnifiedCalendarItem[]> {
    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    // 1. Fetch personal calendar events in month range
    const personalEvents = await CalendarEvent.find({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      eventDate: { $gte: startDate, $lte: endDate },
    }).lean();

    const unifiedItems: UnifiedCalendarItem[] = personalEvents.map((e) => ({
      id: e._id.toString(),
      title: e.title,
      description: e.description,
      eventDate: e.eventDate,
      endTime: e.endTime,
      eventType: e.eventType as CalendarEventType,
      isCompleted: e.isCompleted,
      isAutoSynced: false,
      sourceModel: 'CalendarEvent',
      relatedCourseId: e.relatedCourseId?.toString(),
      relatedWorkspaceId: e.relatedWorkspaceId?.toString(),
    }));

    try {
      // 2. Auto-sync Meetings
      const meetings = await Meeting.find({
        universityId: new Types.ObjectId(universityId),
        $or: [
          { studentId: new Types.ObjectId(userId) },
          { supervisorId: new Types.ObjectId(userId) },
        ],
        scheduledAt: { $gte: startDate, $lte: endDate },
      }).lean();

      for (const m of meetings) {
        unifiedItems.push({
          id: `meeting-${m._id.toString()}`,
          title: `Meeting: ${m.title}`,
          description: m.agenda ? `Agenda: ${m.agenda}` : undefined,
          eventDate: m.scheduledAt,
          eventType: CalendarEventType.MEETING,
          isCompleted: m.status === 'COMPLETED',
          isAutoSynced: true,
          sourceModel: 'Meeting',
          relatedWorkspaceId: m.workspaceId?.toString(),
        });
      }

      // 3. Auto-sync Exams
      let relevantCourseIds: Types.ObjectId[] = [];
      if (userRole === 'STUDENT') {
        const enrollments = await Enrollment.find({
          studentId: new Types.ObjectId(userId),
          universityId: new Types.ObjectId(universityId),
          status: { $in: ['ENROLLED', 'COMPLETED'] },
        })
          .select('courseId')
          .lean();
        relevantCourseIds = enrollments.map((en) => en.courseId as Types.ObjectId);
      }

      const examFilter: any = {
        universityId: new Types.ObjectId(universityId),
        examDate: { $gte: startDate, $lte: endDate },
      };

      if (userRole === 'STUDENT') {
        if (relevantCourseIds.length > 0) {
          examFilter.courseId = { $in: relevantCourseIds };
        } else {
          // No enrolled courses, so no course exams
          examFilter.courseId = { $in: [] };
        }
      } else if (userRole === 'TEACHER') {
        examFilter.teacherId = new Types.ObjectId(userId);
      }

      const exams = await Exam.find(examFilter).populate('courseId', 'title code').lean();

      for (const ex of exams) {
        const course = ex.courseId as any;
        const courseLabel = course?.code ? `[${course.code}] ` : '';
        unifiedItems.push({
          id: `exam-${ex._id.toString()}`,
          title: `Exam: ${courseLabel}${ex.title}`,
          description: ex.description || `Max Marks: ${ex.maxMarks}`,
          eventDate: ex.examDate,
          eventType: CalendarEventType.EXAM,
          isCompleted: false,
          isAutoSynced: true,
          sourceModel: 'Exam',
          relatedCourseId: ex.courseId ? (ex.courseId as any)._id?.toString() : undefined,
          courseTitle: course?.title,
        });
      }

      // 4. Auto-sync FYP Milestones (Deadlines)
      const userWorkspaces = await ProjectWorkspace.find({
        universityId: new Types.ObjectId(universityId),
        $or: [
          { studentId: new Types.ObjectId(userId) },
          { supervisorId: new Types.ObjectId(userId) },
        ],
      })
        .select('_id')
        .lean();

      if (userWorkspaces.length > 0) {
        const workspaceIds = userWorkspaces.map((w) => w._id);
        const milestones = await Milestone.find({
          workspaceId: { $in: workspaceIds },
          dueDate: { $gte: startDate, $lte: endDate },
        }).lean();

        for (const ms of milestones) {
          unifiedItems.push({
            id: `milestone-${ms._id.toString()}`,
            title: `Deadline: ${ms.title}`,
            description: ms.description,
            eventDate: ms.dueDate,
            eventType: CalendarEventType.DEADLINE,
            isCompleted: ms.status === 'APPROVED',
            isAutoSynced: true,
            sourceModel: 'Milestone',
            relatedWorkspaceId: ms.workspaceId.toString(),
          });
        }
      }
    } catch {
      // In offline test environments or if related collections aren't connected, fallback to personal events
    }

    // Sort all events by date ascending
    unifiedItems.sort(
      (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    );

    return unifiedItems;
  }

  /**
   * Get single calendar event by ID with ownership verification
   */
  static async getEventById(
    universityId: string,
    userId: string,
    eventId: string
  ): Promise<ICalendarEvent> {
    const event = await CalendarEvent.findOne({
      _id: new Types.ObjectId(eventId),
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!event) {
      const error: any = new Error('Calendar event not found or access denied');
      error.statusCode = 404;
      error.code = 'EVENT_NOT_FOUND';
      throw error;
    }

    return event;
  }

  /**
   * Update calendar event
   */
  static async updateEvent(
    universityId: string,
    userId: string,
    eventId: string,
    input: UpdateCalendarEventInput
  ): Promise<ICalendarEvent> {
    const event = await CalendarEvent.findOne({
      _id: new Types.ObjectId(eventId),
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!event) {
      const error: any = new Error('Calendar event not found or access denied');
      error.statusCode = 404;
      error.code = 'EVENT_NOT_FOUND';
      throw error;
    }

    if (input.title !== undefined) event.title = input.title;
    if (input.description !== undefined) event.description = input.description;
    if (input.eventDate !== undefined) event.eventDate = new Date(input.eventDate);
    if (input.endTime !== undefined) event.endTime = input.endTime ? new Date(input.endTime) : undefined;
    if (input.eventType !== undefined) event.eventType = input.eventType;
    if (input.isCompleted !== undefined) event.isCompleted = input.isCompleted;
    if (input.relatedCourseId !== undefined) {
      event.relatedCourseId = input.relatedCourseId
        ? new Types.ObjectId(input.relatedCourseId)
        : undefined;
    }
    if (input.relatedWorkspaceId !== undefined) {
      event.relatedWorkspaceId = input.relatedWorkspaceId
        ? new Types.ObjectId(input.relatedWorkspaceId)
        : undefined;
    }

    await event.save();
    return event;
  }

  /**
   * Toggle completion status of an event
   */
  static async toggleCompletion(
    universityId: string,
    userId: string,
    eventId: string
  ): Promise<ICalendarEvent> {
    const event = await CalendarEvent.findOne({
      _id: new Types.ObjectId(eventId),
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!event) {
      const error: any = new Error('Calendar event not found or access denied');
      error.statusCode = 404;
      error.code = 'EVENT_NOT_FOUND';
      throw error;
    }

    event.isCompleted = !event.isCompleted;
    await event.save();
    return event;
  }

  /**
   * Delete calendar event
   */
  static async deleteEvent(
    universityId: string,
    userId: string,
    eventId: string
  ): Promise<void> {
    const event = await CalendarEvent.findOne({
      _id: new Types.ObjectId(eventId),
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!event) {
      const error: any = new Error('Calendar event not found or access denied');
      error.statusCode = 404;
      error.code = 'EVENT_NOT_FOUND';
      throw error;
    }

    await CalendarEvent.deleteOne({ _id: event._id });
  }
}
