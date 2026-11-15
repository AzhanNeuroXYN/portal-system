export type WorkspaceStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';

export type MilestoneStatus =
  | 'PENDING'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REVISION_REQUIRED';

export type MeetingStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface IProjectWorkspace {
  id: string;
  proposalId: {
    id: string;
    title: string;
    abstract: string;
    objectives: string;
    methodology: string;
    status: string;
  };
  studentId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  supervisorId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  universityId: string;
  status: WorkspaceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface IMilestone {
  id: string;
  workspaceId: string;
  universityId: string;
  title: string;
  description: string;
  dueDate: string;
  submissionUrl?: string;
  submissionNotes?: string;
  submittedAt?: string;
  status: MilestoneStatus;
  teacherFeedback?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  order?: number;
  createdAt: string;
  updatedAt: string;
}

export interface IMeeting {
  id: string;
  workspaceId: string;
  universityId: string;
  supervisorId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  studentId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  title: string;
  agenda: string;
  scheduledAt: string;
  meetingLink?: string;
  notes?: string;
  status: MeetingStatus;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMilestoneInput {
  title: string;
  description: string;
  dueDate: string;
  order?: number;
}

export interface SubmitMilestoneInput {
  submissionUrl?: string;
  submissionNotes?: string;
}

export interface ReviewMilestoneInput {
  decision: 'APPROVED' | 'REVISION_REQUIRED';
  teacherFeedback: string;
}

export interface CreateMeetingInput {
  title: string;
  agenda: string;
  scheduledAt: string;
  meetingLink?: string;
}

export interface UpdateMeetingInput {
  status?: MeetingStatus;
  notes?: string;
  meetingLink?: string;
}

export interface MilestoneStats {
  total: number;
  approved: number;
  submitted: number;
  pending: number;
  progressPercentage: number;
}
