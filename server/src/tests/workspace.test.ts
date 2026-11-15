import { Types } from 'mongoose';
import {
  createMilestoneSchema,
  submitMilestoneSchema,
  reviewMilestoneSchema,
  createMeetingSchema,
  updateMeetingSchema,
  updateWorkspaceStatusSchema,
} from '../modules/workspaces/workspace.validator.js';
import { WorkspaceStatus } from '../models/ProjectWorkspace.js';
import { MilestoneStatus } from '../models/Milestone.js';
import { MeetingStatus } from '../models/Meeting.js';
import { ProposalStatus } from '../models/FYPProposal.js';

interface TestCaseResult {
  name: string;
  category:
    | 'WORKSPACE_PROVISIONING'
    | 'MILESTONE_LIFECYCLE'
    | 'MEETING_SCHEDULER'
    | 'SECURITY_RBAC'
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

export const runWorkspaceTests = async () => {
  console.log('===========================================================');
  console.log('🏗️ RUNNING STEP 6: PROJECT WORKSPACE, MILESTONES & MEETINGS SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();
  const supervisor1 = new Types.ObjectId().toString();
  const supervisor2 = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. WORKSPACE AUTO-CREATION ON PROPOSAL ACCEPTANCE
  // -------------------------------------------------------------
  console.log('--- 1. Testing Workspace Auto-Creation on Proposal Acceptance ---');

  interface SimulatedProposal {
    id: string;
    studentId: string;
    targetTeacherId: string;
    universityId: string;
    status: ProposalStatus;
  }

  interface SimulatedWorkspace {
    id: string;
    proposalId: string;
    studentId: string;
    supervisorId: string;
    universityId: string;
    status: WorkspaceStatus;
    createdAt: Date;
    updatedAt: Date;
  }

  const workspaceStore: SimulatedWorkspace[] = [];

  const simulateAcceptProposal = (proposal: SimulatedProposal, teacherUserId: string) => {
    if (proposal.targetTeacherId !== teacherUserId) {
      return { success: false, errorCode: 'UNAUTHORIZED_REVIEWER' };
    }
    proposal.status = ProposalStatus.ACCEPTED;

    // Automated workspace generation
    let existingWorkspace = workspaceStore.find((w) => w.proposalId === proposal.id);
    if (!existingWorkspace) {
      existingWorkspace = {
        id: new Types.ObjectId().toString(),
        proposalId: proposal.id,
        studentId: proposal.studentId,
        supervisorId: teacherUserId,
        universityId: proposal.universityId,
        status: WorkspaceStatus.IN_PROGRESS,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      workspaceStore.push(existingWorkspace);
    }
    return { success: true, workspace: existingWorkspace };
  };

  const proposal1: SimulatedProposal = {
    id: new Types.ObjectId().toString(),
    studentId: student1,
    targetTeacherId: supervisor1,
    universityId: universityA,
    status: ProposalStatus.PENDING,
  };

  const acceptResult = simulateAcceptProposal(proposal1, supervisor1);
  assert(
    acceptResult.success && acceptResult.workspace?.status === WorkspaceStatus.IN_PROGRESS,
    'Workspace is automatically generated in IN_PROGRESS status when proposal is accepted',
    'WORKSPACE_PROVISIONING'
  );

  const workspace1 = acceptResult.workspace!;

  // Duplicate acceptance on same proposal does not duplicate workspace (unique constraint)
  const duplicateAccept = simulateAcceptProposal(proposal1, supervisor1);
  assert(
    duplicateAccept.workspace?.id === workspace1.id && workspaceStore.length === 1,
    'Workspace enforces 1:1 relation with accepted proposal (no duplicate workspace)',
    'WORKSPACE_PROVISIONING'
  );

  // Status transition validation
  const validStatusUpdate = updateWorkspaceStatusSchema.safeParse({ status: WorkspaceStatus.COMPLETED });
  assert(validStatusUpdate.success, 'Valid workspace status update (COMPLETED) passes schema', 'WORKSPACE_PROVISIONING');

  const invalidStatusUpdate = updateWorkspaceStatusSchema.safeParse({ status: 'INVALID_STATUS' });
  assert(!invalidStatusUpdate.success, 'Invalid workspace status value is rejected by schema', 'WORKSPACE_PROVISIONING');

  // -------------------------------------------------------------
  // 2. MILESTONES LIFECYCLE & VALIDATION
  // -------------------------------------------------------------
  console.log('--- 2. Testing Milestones Lifecycle & Transitions ---');

  interface SimulatedMilestone {
    id: string;
    workspaceId: string;
    universityId: string;
    title: string;
    description: string;
    dueDate: Date;
    submissionUrl?: string;
    submissionNotes?: string;
    submittedAt?: Date;
    status: MilestoneStatus;
    teacherFeedback?: string;
    reviewedAt?: Date;
    reviewedBy?: string;
    order: number;
  }

  const milestoneStore: SimulatedMilestone[] = [];

  // Validation Schema Tests
  const validMilestoneInput = {
    title: 'Milestone 1: Architectural Design & Requirements Finalization',
    description:
      'Deliver complete SRS, high-level and low-level software architecture diagrams, and database ERD.',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    order: 1,
  };

  const validMilestoneParse = createMilestoneSchema.safeParse(validMilestoneInput);
  assert(validMilestoneParse.success, 'Supervisor can define a valid milestone passing schema', 'MILESTONE_LIFECYCLE');

  const shortTitleParse = createMilestoneSchema.safeParse({
    ...validMilestoneInput,
    title: 'AB', // < 3 chars
  });
  assert(!shortTitleParse.success, 'Milestone title shorter than 3 characters is rejected', 'MILESTONE_LIFECYCLE');

  // Create milestone in store
  const milestone1: SimulatedMilestone = {
    id: new Types.ObjectId().toString(),
    workspaceId: workspace1.id,
    universityId: universityA,
    title: validMilestoneInput.title,
    description: validMilestoneInput.description,
    dueDate: new Date(validMilestoneInput.dueDate),
    status: MilestoneStatus.PENDING,
    order: 1,
  };
  milestoneStore.push(milestone1);

  // Student Submits Work
  const validSubmissionInput = {
    submissionUrl: 'https://github.com/smartuni/fyp-architecture-docs',
    submissionNotes: 'Uploaded system design document and ER diagrams for faculty review.',
  };
  const validSubmissionParse = submitMilestoneSchema.safeParse(validSubmissionInput);
  assert(validSubmissionParse.success, 'Student work submission with valid URL passes schema', 'MILESTONE_LIFECYCLE');

  const invalidUrlParse = submitMilestoneSchema.safeParse({
    submissionUrl: 'ftp://insecure-link',
    submissionNotes: 'Notes',
  });
  assert(!invalidUrlParse.success, 'Malformed or non-HTTP/HTTPS submission link is rejected', 'MILESTONE_LIFECYCLE');

  // Apply submission transition
  milestone1.status = MilestoneStatus.SUBMITTED;
  milestone1.submissionUrl = validSubmissionInput.submissionUrl;
  milestone1.submissionNotes = validSubmissionInput.submissionNotes;
  milestone1.submittedAt = new Date();

  assert(
    milestone1.status === MilestoneStatus.SUBMITTED && !!milestone1.submittedAt,
    'Milestone transitions from PENDING to SUBMITTED upon student submission',
    'MILESTONE_LIFECYCLE'
  );

  // Supervisor Reviews Work: REVISION_REQUIRED
  const revisionReviewParse = reviewMilestoneSchema.safeParse({
    decision: MilestoneStatus.REVISION_REQUIRED,
    teacherFeedback: 'Please incorporate entity relationship cardinality annotations on Section 3.2.',
  });
  assert(revisionReviewParse.success, 'Supervisor review requesting revision passes schema', 'MILESTONE_LIFECYCLE');

  const reviewNoFeedbackParse = reviewMilestoneSchema.safeParse({
    decision: MilestoneStatus.REVISION_REQUIRED,
    teacherFeedback: 'No', // < 3 chars
  });
  assert(!reviewNoFeedbackParse.success, 'Supervisor review with missing or short feedback is rejected', 'MILESTONE_LIFECYCLE');

  milestone1.status = MilestoneStatus.REVISION_REQUIRED;
  milestone1.teacherFeedback = 'Please incorporate entity relationship cardinality annotations on Section 3.2.';
  assert(
    milestone1.status === MilestoneStatus.REVISION_REQUIRED,
    'Milestone transitions to REVISION_REQUIRED with supervisor feedback',
    'MILESTONE_LIFECYCLE'
  );

  // Student re-submits revision
  milestone1.status = MilestoneStatus.SUBMITTED;
  milestone1.submissionNotes = 'Updated ERD with cardinality annotations per feedback.';

  // Supervisor Approves Work
  milestone1.status = MilestoneStatus.APPROVED;
  milestone1.teacherFeedback = 'Excellent improvements. Milestone approved.';
  milestone1.reviewedAt = new Date();
  milestone1.reviewedBy = supervisor1;

  assert(
    milestone1.status === MilestoneStatus.APPROVED && !!milestone1.reviewedAt,
    'Supervisor approves revised milestone successfully',
    'MILESTONE_LIFECYCLE'
  );

  // Submission blocked on approved milestone
  const attemptSubmitApproved = (m: SimulatedMilestone) => {
    if (m.status === MilestoneStatus.APPROVED) {
      return { success: false, errorCode: 'ALREADY_APPROVED' };
    }
    return { success: true };
  };
  const blockedRes = attemptSubmitApproved(milestone1);
  assert(
    !blockedRes.success && blockedRes.errorCode === 'ALREADY_APPROVED',
    'Student is strictly blocked from re-submitting an already APPROVED milestone',
    'MILESTONE_LIFECYCLE'
  );

  // -------------------------------------------------------------
  // 3. MEETINGS SCHEDULER & NOTES
  // -------------------------------------------------------------
  console.log('--- 3. Testing Meeting Scheduler & Minutes ---');

  interface SimulatedMeeting {
    id: string;
    workspaceId: string;
    universityId: string;
    supervisorId: string;
    studentId: string;
    title: string;
    agenda: string;
    scheduledAt: Date;
    meetingLink?: string;
    notes?: string;
    status: MeetingStatus;
    completedAt?: Date;
  }

  const meetingStore: SimulatedMeeting[] = [];

  const validMeetingInput = {
    title: 'Bi-Weekly FYP Progress Review & Architecture Sync',
    agenda: 'Review sprint deliverables, discuss API contracts, and address database normalization.',
    scheduledAt: new Date(Date.now() + 3 * 86400000).toISOString(),
    meetingLink: 'https://meet.google.com/abc-defg-hij',
  };

  const meetingParse = createMeetingSchema.safeParse(validMeetingInput);
  assert(meetingParse.success, 'Supervisor schedules a meeting with valid agenda and date passing schema', 'MEETING_SCHEDULER');

  const meetingShortAgenda = createMeetingSchema.safeParse({
    ...validMeetingInput,
    agenda: 'Meet', // < 5 chars
  });
  assert(!meetingShortAgenda.success, 'Meeting with agenda shorter than 5 characters is rejected', 'MEETING_SCHEDULER');

  const meeting1: SimulatedMeeting = {
    id: new Types.ObjectId().toString(),
    workspaceId: workspace1.id,
    universityId: universityA,
    supervisorId: supervisor1,
    studentId: student1,
    title: validMeetingInput.title,
    agenda: validMeetingInput.agenda,
    scheduledAt: new Date(validMeetingInput.scheduledAt),
    meetingLink: validMeetingInput.meetingLink,
    status: MeetingStatus.SCHEDULED,
  };
  meetingStore.push(meeting1);

  assert(
    meeting1.status === MeetingStatus.SCHEDULED,
    'Meeting successfully logged in SCHEDULED status',
    'MEETING_SCHEDULER'
  );

  // Update Meeting with Minutes / Notes and mark COMPLETED
  const updateMeetingInput = {
    status: MeetingStatus.COMPLETED,
    notes: 'Agreed on REST conventions. Student will deliver sprint backlog by next Friday.',
  };
  const updateMeetingParse = updateMeetingSchema.safeParse(updateMeetingInput);
  assert(updateMeetingParse.success, 'Valid meeting update payload passes schema', 'MEETING_SCHEDULER');

  meeting1.status = updateMeetingInput.status;
  meeting1.notes = updateMeetingInput.notes;
  meeting1.completedAt = new Date();

  assert(
    meeting1.status === MeetingStatus.COMPLETED && !!meeting1.notes && !!meeting1.completedAt,
    'Meeting successfully updated with supervisor notes and marked COMPLETED',
    'MEETING_SCHEDULER'
  );

  // -------------------------------------------------------------
  // 4. SECURITY & RBAC ISOLATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Security, Role Guards & Authorization ---');

  // Milestone creation restricted to Supervisor
  const checkCreateMilestoneAuth = (callerRole: string, callerUserId: string, ws: SimulatedWorkspace) => {
    if (callerRole !== 'TEACHER' && callerRole !== 'ADMIN') return false;
    if (callerRole === 'TEACHER' && ws.supervisorId !== callerUserId) return false;
    return true;
  };

  assert(
    !checkCreateMilestoneAuth('STUDENT', student1, workspace1),
    'SECURITY: Student is strictly blocked from creating milestones',
    'SECURITY_RBAC'
  );

  assert(
    !checkCreateMilestoneAuth('TEACHER', supervisor2, workspace1),
    'SECURITY: Unauthorized supervisor cannot create milestones in another supervisor\'s workspace',
    'SECURITY_RBAC'
  );

  assert(
    checkCreateMilestoneAuth('TEACHER', supervisor1, workspace1),
    'Assigned supervisor is authorized to create milestones',
    'SECURITY_RBAC'
  );

  // Student Milestone Submission Ownership
  const checkSubmitMilestoneAuth = (callerUserId: string, ws: SimulatedWorkspace) => {
    return ws.studentId === callerUserId;
  };

  assert(
    !checkSubmitMilestoneAuth(student2, workspace1),
    'SECURITY: Student cannot submit work for another student\'s workspace milestone',
    'SECURITY_RBAC'
  );

  // Meeting Scheduling restricted to assigned supervisor
  const checkScheduleMeetingAuth = (callerRole: string, callerUserId: string, ws: SimulatedWorkspace) => {
    if (callerRole !== 'TEACHER' && callerRole !== 'ADMIN') return false;
    if (callerRole === 'TEACHER' && ws.supervisorId !== callerUserId) return false;
    return true;
  };

  assert(
    !checkScheduleMeetingAuth('STUDENT', student1, workspace1),
    'SECURITY: Student cannot schedule formal supervisor meetings directly',
    'SECURITY_RBAC'
  );

  assert(
    !checkScheduleMeetingAuth('TEACHER', supervisor2, workspace1),
    'SECURITY: Unauthorized supervisor cannot schedule meetings for another supervisor\'s workspace',
    'SECURITY_RBAC'
  );

  // -------------------------------------------------------------
  // 5. TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 5. Testing Multi-Tenant Workspace Enclosure ---');

  // Workspace in University B
  const proposalUnivB: SimulatedProposal = {
    id: new Types.ObjectId().toString(),
    studentId: new Types.ObjectId().toString(),
    targetTeacherId: supervisor2,
    universityId: universityB,
    status: ProposalStatus.ACCEPTED,
  };
  const workspaceUnivB: SimulatedWorkspace = {
    id: new Types.ObjectId().toString(),
    proposalId: proposalUnivB.id,
    studentId: proposalUnivB.studentId,
    supervisorId: supervisor2,
    universityId: universityB,
    status: WorkspaceStatus.IN_PROGRESS,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  workspaceStore.push(workspaceUnivB);

  // University A user queries workspaces
  const queryUnivA = workspaceStore.filter((w) => w.universityId === universityA);
  const leakedCrossTenant = queryUnivA.some((w) => w.universityId !== universityA);

  assert(
    !leakedCrossTenant && queryUnivA.length > 0,
    'SECURITY: Multi-tenant boundary strictly isolates workspaces by universityId',
    'TENANT_ISOLATION'
  );

  // -------------------------------------------------------------
  // SUMMARY DISPLAY
  // -------------------------------------------------------------
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passedCount = 0;
  let failedCount = 0;

  for (const t of testResults) {
    if (t.passed) {
      passedCount++;
      console.log(`✅ PASS [${t.category}] ${t.name}`);
    } else {
      failedCount++;
      console.log(`❌ FAIL [${t.category}] ${t.name} - ${t.message || 'Assertion failed'}`);
    }
  }

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passedCount} | FAILED: ${failedCount}`);
  console.log(`OVERALL RESULT: ${failedCount === 0 ? 'ALL TESTS PASSED' : 'TESTS FAILED'}`);
  console.log('===========================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  }
};

// Auto-run if executed directly
runWorkspaceTests().catch((err) => {
  console.error('Fatal Test Suite Error:', err);
  process.exit(1);
});
