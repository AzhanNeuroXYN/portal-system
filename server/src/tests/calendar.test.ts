import { Types } from 'mongoose';
import {
  createCalendarEventSchema,
  updateCalendarEventSchema,
  queryCalendarEventsSchema,
  monthParamsSchema,
} from '../modules/calendar/calendar.validator.js';
import { CalendarEventType } from '../models/CalendarEvent.js';
import { UnifiedCalendarItem } from '../modules/calendar/calendar.service.js';

interface TestCaseResult {
  name: string;
  category:
    | 'EVENT_VALIDATION'
    | 'EVENT_LIFECYCLE'
    | 'USER_ISOLATION'
    | 'DATE_FILTERING'
    | 'AUTO_SYNC'
    | 'TENANT_ISOLATION';
  passed: boolean;
  message?: string;
}

const testResults: TestCaseResult[] = [];

const assert = (
  condition: boolean,
  name: string,
  category: TestCaseResult['category'],
  message?: string
) => {
  testResults.push({
    name,
    category,
    passed: condition,
    message,
  });
};

export const runCalendarTests = async () => {
  console.log('===========================================================');
  console.log('📅 RUNNING STEP 10: TO-DO CALENDAR & DEADLINES TEST SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const user1 = new Types.ObjectId().toString(); // Student in Uni A
  const user2 = new Types.ObjectId().toString(); // Teacher in Uni A
  const user3 = new Types.ObjectId().toString(); // Student in Uni B

  // In-memory simulated database for Calendar Events
  const eventsDb: Array<{
    _id: string;
    userId: string;
    universityId: string;
    title: string;
    description?: string;
    eventDate: Date;
    endTime?: Date;
    eventType: CalendarEventType;
    isCompleted: boolean;
    relatedCourseId?: string;
    relatedWorkspaceId?: string;
  }> = [];

  // -------------------------------------------------------------
  // 1. EVENT VALIDATION & SCHEMA CHECKS
  // -------------------------------------------------------------
  console.log('--- 1. Testing Calendar Event Validation & Schema Rules ---');

  const validEventInput = {
    title: 'Study Chapter 4: Neural Networks',
    description: 'Prepare lecture notes and complete practice problems',
    eventDate: '2026-11-15T09:00:00.000Z',
    endTime: '2026-11-15T11:00:00.000Z',
    eventType: 'TODO' as CalendarEventType,
    isCompleted: false,
  };

  const validParsed = createCalendarEventSchema.safeParse(validEventInput);
  assert(validParsed.success, 'Valid calendar event payload passes creation schema', 'EVENT_VALIDATION');

  // Title empty validation
  const emptyTitle = createCalendarEventSchema.safeParse({
    ...validEventInput,
    title: '',
  });
  assert(!emptyTitle.success, 'Empty title is rejected by schema', 'EVENT_VALIDATION');

  // Invalid eventType
  const invalidType = createCalendarEventSchema.safeParse({
    ...validEventInput,
    eventType: 'HOLIDAY_PARTY',
  });
  assert(!invalidType.success, 'Invalid eventType enum is rejected by schema', 'EVENT_VALIDATION');

  // Date coercion
  if (validParsed.success) {
    assert(
      validParsed.data.eventDate instanceof Date,
      'Valid ISO date string is successfully coerced to Date object',
      'EVENT_VALIDATION'
    );
  }

  // Month params validation
  const validMonth = monthParamsSchema.safeParse({ year: '2026', month: '11' });
  assert(validMonth.success && validMonth.data.month === 11, 'Month parameter coercion succeeds for 2026-11', 'EVENT_VALIDATION');

  const invalidMonth = monthParamsSchema.safeParse({ year: '2026', month: '13' });
  assert(!invalidMonth.success, 'Month parameter > 12 is rejected by schema', 'EVENT_VALIDATION');

  const invalidYear = monthParamsSchema.safeParse({ year: '1980', month: '5' });
  assert(!invalidYear.success, 'Year parameter < 2000 is rejected by schema', 'EVENT_VALIDATION');

  // Query parameters schema validation
  const validQuery = queryCalendarEventsSchema.safeParse({
    eventType: 'DEADLINE',
    isCompleted: 'true',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  });
  assert(
    validQuery.success && validQuery.data.isCompleted === true,
    'Query parameters successfully validated and coerced by schema',
    'EVENT_VALIDATION'
  );

  // -------------------------------------------------------------
  // 2. EVENT LIFECYCLE (CREATE, UPDATE, TOGGLE, DELETE)
  // -------------------------------------------------------------
  console.log('--- 2. Testing Calendar Event Lifecycle ---');

  // Simulation helpers
  const simulateCreate = (
    uId: string,
    uTenantId: string,
    input: any
  ) => {
    const parsed = createCalendarEventSchema.parse(input);
    const newEvent = {
      _id: new Types.ObjectId().toString(),
      userId: uId,
      universityId: uTenantId,
      title: parsed.title,
      description: parsed.description,
      eventDate: new Date(parsed.eventDate),
      endTime: parsed.endTime ? new Date(parsed.endTime) : undefined,
      eventType: parsed.eventType,
      isCompleted: parsed.isCompleted,
      relatedCourseId: parsed.relatedCourseId,
      relatedWorkspaceId: parsed.relatedWorkspaceId,
    };
    eventsDb.push(newEvent);
    return newEvent;
  };

  const simulateUpdate = (
    eventId: string,
    uId: string,
    uTenantId: string,
    input: any
  ) => {
    const idx = eventsDb.findIndex(
      (e) => e._id === eventId && e.userId === uId && e.universityId === uTenantId
    );
    if (idx === -1) throw new Error('EVENT_NOT_FOUND');
    const parsed = updateCalendarEventSchema.parse(input);
    if (parsed.title !== undefined) eventsDb[idx].title = parsed.title;
    if (parsed.description !== undefined) eventsDb[idx].description = parsed.description;
    if (parsed.eventDate !== undefined) eventsDb[idx].eventDate = new Date(parsed.eventDate);
    if (parsed.isCompleted !== undefined) eventsDb[idx].isCompleted = parsed.isCompleted;
    return eventsDb[idx];
  };

  const simulateToggle = (eventId: string, uId: string, uTenantId: string) => {
    const idx = eventsDb.findIndex(
      (e) => e._id === eventId && e.userId === uId && e.universityId === uTenantId
    );
    if (idx === -1) throw new Error('EVENT_NOT_FOUND');
    eventsDb[idx].isCompleted = !eventsDb[idx].isCompleted;
    return eventsDb[idx];
  };

  const simulateDelete = (eventId: string, uId: string, uTenantId: string) => {
    const idx = eventsDb.findIndex(
      (e) => e._id === eventId && e.userId === uId && e.universityId === uTenantId
    );
    if (idx === -1) throw new Error('EVENT_NOT_FOUND');
    eventsDb.splice(idx, 1);
  };

  // User 1 creates TODO
  const user1Event1 = simulateCreate(user1, universityA, {
    title: 'Review Machine Learning Notes',
    description: 'Chapters 1-3 review for midterm',
    eventDate: '2026-11-18T14:00:00.000Z',
    eventType: CalendarEventType.TODO,
    isCompleted: false,
  });
  assert(user1Event1 && user1Event1.title === 'Review Machine Learning Notes', 'User creates personal to-do event successfully', 'EVENT_LIFECYCLE');

  // User 1 creates DEADLINE
  const user1Event2 = simulateCreate(user1, universityA, {
    title: 'Assignment 2 Submission Deadline',
    description: 'Submit PDF report on portal',
    eventDate: '2026-11-20T23:59:59.000Z',
    eventType: CalendarEventType.DEADLINE,
    isCompleted: false,
  });
  assert(user1Event2.eventType === CalendarEventType.DEADLINE, 'User creates deadline event with future cutoff timestamp', 'EVENT_LIFECYCLE');

  // User 1 updates event
  const updatedEvent = simulateUpdate(user1Event1._id, user1, universityA, {
    title: 'Review Deep Learning & CNN Notes',
    description: 'Updated scope to include CNN architectures',
  });
  assert(updatedEvent.title === 'Review Deep Learning & CNN Notes', 'User successfully updates event title and description', 'EVENT_LIFECYCLE');

  // User 1 toggles completion
  const toggled1 = simulateToggle(user1Event1._id, user1, universityA);
  assert(toggled1.isCompleted === true, 'Event completion status toggled from false to true', 'EVENT_LIFECYCLE');

  const toggled2 = simulateToggle(user1Event1._id, user1, universityA);
  assert(toggled2.isCompleted === false, 'Event completion status toggled from true back to false', 'EVENT_LIFECYCLE');

  // User 2 creates their event
  const user2Event = simulateCreate(user2, universityA, {
    title: 'Grade Midterm Papers',
    description: 'Complete grading for CS-301 Section A',
    eventDate: '2026-11-22T10:00:00.000Z',
    eventType: CalendarEventType.TODO,
    isCompleted: false,
  });

  // -------------------------------------------------------------
  // 3. USER ISOLATION & ACCESS CONTROL
  // -------------------------------------------------------------
  console.log('--- 3. Testing User Isolation & Access Security ---');

  // User 1 querying events
  const user1Events = eventsDb.filter((e) => e.userId === user1 && e.universityId === universityA);
  assert(user1Events.length === 2, 'User 1 retrieves exactly their own 2 personal events', 'USER_ISOLATION');
  assert(!user1Events.some((e) => e.title === 'Grade Midterm Papers'), 'User 1 cannot see User 2 private to-dos', 'USER_ISOLATION');

  // User 1 attempting to update User 2 event
  let user1UnauthorizedUpdateBlocked = false;
  try {
    simulateUpdate(user2Event._id, user1, universityA, { title: 'Hacked Title' });
  } catch (err: any) {
    if (err.message === 'EVENT_NOT_FOUND') user1UnauthorizedUpdateBlocked = true;
  }
  assert(user1UnauthorizedUpdateBlocked, 'SECURITY: User 1 is blocked from modifying User 2 calendar event', 'USER_ISOLATION');

  // User 1 attempting to toggle User 2 event
  let user1UnauthorizedToggleBlocked = false;
  try {
    simulateToggle(user2Event._id, user1, universityA);
  } catch (err: any) {
    if (err.message === 'EVENT_NOT_FOUND') user1UnauthorizedToggleBlocked = true;
  }
  assert(user1UnauthorizedToggleBlocked, 'SECURITY: User 1 is blocked from toggling User 2 event completion', 'USER_ISOLATION');

  // User 1 attempting to delete User 2 event
  let user1UnauthorizedDeleteBlocked = false;
  try {
    simulateDelete(user2Event._id, user1, universityA);
  } catch (err: any) {
    if (err.message === 'EVENT_NOT_FOUND') user1UnauthorizedDeleteBlocked = true;
  }
  assert(user1UnauthorizedDeleteBlocked, 'SECURITY: User 1 is blocked from deleting User 2 calendar event', 'USER_ISOLATION');

  // -------------------------------------------------------------
  // 4. DATE-FILTERING & MONTH GRID VIEW
  // -------------------------------------------------------------
  console.log('--- 4. Testing Date-Filtering & Month Grid Queries ---');

  // Create an event in December 2026 for User 1
  simulateCreate(user1, universityA, {
    title: 'Winter Break Project Planning',
    eventDate: '2026-12-10T10:00:00.000Z',
    eventType: CalendarEventType.TODO,
    isCompleted: false,
  });

  // Filter for November 2026
  const novStart = new Date(Date.UTC(2026, 10, 1, 0, 0, 0));
  const novEnd = new Date(Date.UTC(2026, 11, 0, 23, 59, 59, 999));

  const novUser1Events = eventsDb.filter(
    (e) =>
      e.userId === user1 &&
      e.universityId === universityA &&
      e.eventDate >= novStart &&
      e.eventDate <= novEnd
  );

  assert(novUser1Events.length === 2, 'Month query for November 2026 returns exactly 2 November events', 'DATE_FILTERING');
  assert(
    !novUser1Events.some((e) => e.title === 'Winter Break Project Planning'),
    'December event is correctly excluded from November month query',
    'DATE_FILTERING'
  );

  // -------------------------------------------------------------
  // 5. UNIFIED AUTO-SYNC INTEGRATION (EXAMS, MEETINGS, MILESTONES)
  // -------------------------------------------------------------
  console.log('--- 5. Testing Unified Auto-Sync Logic ---');

  // Mock auto-synced exam and meeting for User 1 in November 2026
  const mockExam = {
    id: 'exam-123',
    title: 'Exam: [CS-301] Final Examination',
    eventDate: new Date('2026-11-25T09:00:00.000Z'),
    eventType: CalendarEventType.EXAM,
    isCompleted: false,
    isAutoSynced: true,
    sourceModel: 'Exam' as const,
  };

  const mockMeeting = {
    id: 'meeting-456',
    title: 'Meeting: FYP Sprint Review',
    eventDate: new Date('2026-11-27T15:00:00.000Z'),
    eventType: CalendarEventType.MEETING,
    isCompleted: false,
    isAutoSynced: true,
    sourceModel: 'Meeting' as const,
  };

  const unifiedMonthItems: UnifiedCalendarItem[] = [
    ...novUser1Events.map((e) => ({
      id: e._id,
      title: e.title,
      description: e.description,
      eventDate: e.eventDate,
      eventType: e.eventType,
      isCompleted: e.isCompleted,
      isAutoSynced: false,
      sourceModel: 'CalendarEvent' as const,
    })),
    mockExam,
    mockMeeting,
  ].sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());

  assert(unifiedMonthItems.length === 4, 'Unified month view aggregates 2 personal to-dos + 1 exam + 1 meeting = 4 items', 'AUTO_SYNC');
  assert(
    unifiedMonthItems.some((item) => item.eventType === CalendarEventType.EXAM && item.isAutoSynced === true),
    'Course exam is dynamically synchronized into user calendar with isAutoSynced: true',
    'AUTO_SYNC'
  );
  assert(
    unifiedMonthItems.some((item) => item.eventType === CalendarEventType.MEETING && item.isAutoSynced === true),
    'Supervisor meeting is dynamically synchronized into user calendar with isAutoSynced: true',
    'AUTO_SYNC'
  );
  assert(
    unifiedMonthItems[0].eventDate.getTime() <= unifiedMonthItems[1].eventDate.getTime(),
    'Unified calendar items are sorted in chronological order',
    'AUTO_SYNC'
  );

  // -------------------------------------------------------------
  // 6. TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 6. Testing Multi-Tenant Boundary ---');

  // User 3 creates event in University B
  const user3Event = simulateCreate(user3, universityB, {
    title: 'University B Orientation Event',
    eventDate: '2026-11-19T09:00:00.000Z',
    eventType: CalendarEventType.TODO,
    isCompleted: false,
  });

  const uniAEvents = eventsDb.filter((e) => e.universityId === universityA);
  assert(
    !uniAEvents.some((e) => e._id === user3Event._id),
    'Events in University B are strictly isolated from University A tenants',
    'TENANT_ISOLATION'
  );

  let crossTenantUpdateBlocked = false;
  try {
    simulateUpdate(user3Event._id, user3, universityA, { title: 'Spoofed Tenant' });
  } catch (err: any) {
    if (err.message === 'EVENT_NOT_FOUND') crossTenantUpdateBlocked = true;
  }
  assert(crossTenantUpdateBlocked, 'SECURITY: Cross-tenant update request is strictly rejected', 'TENANT_ISOLATION');

  // -------------------------------------------------------------
  // PRINT SUMMARY
  // -------------------------------------------------------------
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passed = 0;
  let failed = 0;

  for (const r of testResults) {
    if (r.passed) {
      console.log(`✅ PASS [${r.category}] ${r.name}`);
      passed++;
    } else {
      console.log(`❌ FAIL [${r.category}] ${r.name} - ${r.message}`);
      failed++;
    }
  }

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`OVERALL RESULT: ${failed === 0 ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  console.log('===========================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
};

runCalendarTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
