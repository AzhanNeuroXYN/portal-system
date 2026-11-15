import { Types } from 'mongoose';
import { ProjectWorkspace, IProjectWorkspace, WorkspaceStatus } from '../../models/ProjectWorkspace.js';
import { Milestone, IMilestone, MilestoneStatus } from '../../models/Milestone.js';
import { Meeting, IMeeting, MeetingStatus } from '../../models/Meeting.js';
import { AppError } from '../../utils/AppError.js';
import { UserRole } from '../../constants/roles.js';
import {
  CreateMilestoneInput,
  SubmitMilestoneInput,
  ReviewMilestoneInput,
  CreateMeetingInput,
  UpdateMeetingInput,
} from './workspace.validator.js';

export class WorkspaceService {
  /**
   * Student fetches their own active project workspace
   */
  public static async getMyStudentWorkspace(
    studentUserId: string,
    universityId: string
  ): Promise<{
    workspace: IProjectWorkspace | null;
    milestoneStats: {
      total: number;
      approved: number;
      submitted: number;
      pending: number;
      progressPercentage: number;
    } | null;
    upcomingMeeting: IMeeting | null;
  }> {
    const workspace = await ProjectWorkspace.findOne({
      studentId: new Types.ObjectId(studentUserId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('proposalId')
      .populate('supervisorId', 'firstName lastName email identifier');

    if (!workspace) {
      return {
        workspace: null,
        milestoneStats: null,
        upcomingMeeting: null,
      };
    }

    const [milestones, upcomingMeeting] = await Promise.all([
      Milestone.find({ workspaceId: workspace._id }),
      Meeting.findOne({
        workspaceId: workspace._id,
        status: MeetingStatus.SCHEDULED,
        scheduledAt: { $gte: new Date(Date.now() - 3600000) }, // within last hour or future
      }).sort({ scheduledAt: 1 }),
    ]);

    const total = milestones.length;
    const approved = milestones.filter((m) => m.status === MilestoneStatus.APPROVED).length;
    const submitted = milestones.filter((m) => m.status === MilestoneStatus.SUBMITTED).length;
    const pending = milestones.filter(
      (m) => m.status === MilestoneStatus.PENDING || m.status === MilestoneStatus.REVISION_REQUIRED
    ).length;
    const progressPercentage = total > 0 ? Math.round((approved / total) * 100) : 0;

    return {
      workspace,
      milestoneStats: {
        total,
        approved,
        submitted,
        pending,
        progressPercentage,
      },
      upcomingMeeting,
    };
  }

  /**
   * Teacher fetches all active workspaces supervised by them
   */
  public static async getSupervisorWorkspaces(
    supervisorUserId: string,
    universityId: string
  ): Promise<any[]> {
    const workspaces = await ProjectWorkspace.find({
      supervisorId: new Types.ObjectId(supervisorUserId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('proposalId', 'title abstract status')
      .populate('studentId', 'firstName lastName email identifier')
      .sort({ updatedAt: -1 });

    const results = await Promise.all(
      workspaces.map(async (ws) => {
        const milestones = await Milestone.find({ workspaceId: ws._id });
        const total = milestones.length;
        const approved = milestones.filter((m) => m.status === MilestoneStatus.APPROVED).length;
        const submitted = milestones.filter((m) => m.status === MilestoneStatus.SUBMITTED).length;

        const nextMeeting = await Meeting.findOne({
          workspaceId: ws._id,
          status: MeetingStatus.SCHEDULED,
        }).sort({ scheduledAt: 1 });

        return {
          workspace: ws,
          stats: {
            totalMilestones: total,
            approvedMilestones: approved,
            submittedAwaitingReview: submitted,
            progressPercentage: total > 0 ? Math.round((approved / total) * 100) : 0,
          },
          nextMeeting,
        };
      })
    );

    return results;
  }

  /**
   * Get single workspace by ID with role & tenant security checks
   */
  public static async getWorkspaceById(
    workspaceId: string,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IProjectWorkspace> {
    if (!Types.ObjectId.isValid(workspaceId)) {
      throw new AppError('Invalid workspace ID format', 400, 'INVALID_ID');
    }

    const workspace = await ProjectWorkspace.findOne({
      _id: new Types.ObjectId(workspaceId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('proposalId')
      .populate('studentId', 'firstName lastName email identifier')
      .populate('supervisorId', 'firstName lastName email identifier');

    if (!workspace) {
      throw new AppError('Workspace not found in your university', 404, 'NOT_FOUND');
    }

    // Role-based authorization
    const isStudentOwner = workspace.studentId._id.toString() === callerUserId;
    const isSupervisor = workspace.supervisorId._id.toString() === callerUserId;
    const isAdmin = callerRole === UserRole.ADMIN;

    if (!isStudentOwner && !isSupervisor && !isAdmin) {
      throw new AppError('Unauthorized access to project workspace', 403, 'FORBIDDEN');
    }

    return workspace;
  }

  /**
   * Update workspace status
   */
  public static async updateWorkspaceStatus(
    workspaceId: string,
    status: WorkspaceStatus,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IProjectWorkspace> {
    const workspace = await this.getWorkspaceById(workspaceId, callerUserId, callerRole, universityId);

    // Only supervisor or admin can change status
    if (callerRole !== UserRole.ADMIN && workspace.supervisorId._id.toString() !== callerUserId) {
      throw new AppError('Only the assigned supervisor or administrator can update workspace status', 403, 'FORBIDDEN');
    }

    workspace.status = status;
    await workspace.save();
    return workspace;
  }

  // ============================================================
  // MILESTONES API
  // ============================================================

  /**
   * Supervisor adds a new milestone to a project workspace
   */
  public static async createMilestone(
    workspaceId: string,
    supervisorUserId: string,
    callerRole: string,
    universityId: string,
    input: CreateMilestoneInput
  ): Promise<IMilestone> {
    const workspace = await this.getWorkspaceById(workspaceId, supervisorUserId, callerRole, universityId);

    // Only supervisor (or admin) can create milestones
    if (callerRole !== UserRole.ADMIN && workspace.supervisorId._id.toString() !== supervisorUserId) {
      throw new AppError('Only the assigned supervisor can create milestones for this workspace', 403, 'FORBIDDEN');
    }

    const count = await Milestone.countDocuments({ workspaceId: workspace._id });

    const milestone = await Milestone.create({
      workspaceId: workspace._id,
      universityId: new Types.ObjectId(universityId),
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      order: input.order !== undefined ? input.order : count + 1,
      status: MilestoneStatus.PENDING,
    });

    return milestone;
  }

  /**
   * List all milestones for a workspace
   */
  public static async getWorkspaceMilestones(
    workspaceId: string,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IMilestone[]> {
    await this.getWorkspaceById(workspaceId, callerUserId, callerRole, universityId);

    return Milestone.find({
      workspaceId: new Types.ObjectId(workspaceId),
      universityId: new Types.ObjectId(universityId),
    }).sort({ order: 1, dueDate: 1 });
  }

  /**
   * Student submits work for a milestone
   */
  public static async submitMilestone(
    milestoneId: string,
    studentUserId: string,
    universityId: string,
    input: SubmitMilestoneInput
  ): Promise<IMilestone> {
    if (!Types.ObjectId.isValid(milestoneId)) {
      throw new AppError('Invalid milestone ID format', 400, 'INVALID_ID');
    }

    const milestone = await Milestone.findOne({
      _id: new Types.ObjectId(milestoneId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!milestone) {
      throw new AppError('Milestone not found', 404, 'NOT_FOUND');
    }

    const workspace = await ProjectWorkspace.findById(milestone.workspaceId);
    if (!workspace) {
      throw new AppError('Associated workspace not found', 404, 'NOT_FOUND');
    }

    // Security check: Only the assigned student can submit
    if (workspace.studentId.toString() !== studentUserId) {
      throw new AppError('Only the assigned student can submit work for this milestone', 403, 'FORBIDDEN');
    }

    if (milestone.status === MilestoneStatus.APPROVED) {
      throw new AppError('Cannot submit work for an already approved milestone', 400, 'ALREADY_APPROVED');
    }

    milestone.submissionUrl = input.submissionUrl;
    milestone.submissionNotes = input.submissionNotes;
    milestone.submittedAt = new Date();
    milestone.status = MilestoneStatus.SUBMITTED;

    await milestone.save();
    return milestone;
  }

  /**
   * Supervisor reviews a submitted milestone (APPROVED or REVISION_REQUIRED)
   */
  public static async reviewMilestone(
    milestoneId: string,
    supervisorUserId: string,
    universityId: string,
    input: ReviewMilestoneInput
  ): Promise<IMilestone> {
    if (!Types.ObjectId.isValid(milestoneId)) {
      throw new AppError('Invalid milestone ID format', 400, 'INVALID_ID');
    }

    const milestone = await Milestone.findOne({
      _id: new Types.ObjectId(milestoneId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!milestone) {
      throw new AppError('Milestone not found', 404, 'NOT_FOUND');
    }

    const workspace = await ProjectWorkspace.findById(milestone.workspaceId);
    if (!workspace) {
      throw new AppError('Associated workspace not found', 404, 'NOT_FOUND');
    }

    // Security check: Only the assigned supervisor can review
    if (workspace.supervisorId.toString() !== supervisorUserId) {
      throw new AppError('Only the assigned supervisor can review this milestone', 403, 'FORBIDDEN');
    }

    milestone.status = input.decision;
    milestone.teacherFeedback = input.teacherFeedback;
    milestone.reviewedAt = new Date();
    milestone.reviewedBy = new Types.ObjectId(supervisorUserId);

    await milestone.save();
    return milestone;
  }

  // ============================================================
  // MEETINGS API
  // ============================================================

  /**
   * Supervisor schedules a meeting with the supervised student
   */
  public static async scheduleMeeting(
    workspaceId: string,
    supervisorUserId: string,
    callerRole: string,
    universityId: string,
    input: CreateMeetingInput
  ): Promise<IMeeting> {
    const workspace = await this.getWorkspaceById(workspaceId, supervisorUserId, callerRole, universityId);

    // Only supervisor or admin can schedule meetings
    if (callerRole !== UserRole.ADMIN && workspace.supervisorId._id.toString() !== supervisorUserId) {
      throw new AppError('Only the assigned supervisor can schedule meetings for this workspace', 403, 'FORBIDDEN');
    }

    const meeting = await Meeting.create({
      workspaceId: workspace._id,
      universityId: new Types.ObjectId(universityId),
      supervisorId: new Types.ObjectId(supervisorUserId),
      studentId: workspace.studentId._id,
      title: input.title,
      agenda: input.agenda,
      scheduledAt: input.scheduledAt,
      meetingLink: input.meetingLink,
      status: MeetingStatus.SCHEDULED,
    });

    return meeting;
  }

  /**
   * List all meetings for a workspace
   */
  public static async getWorkspaceMeetings(
    workspaceId: string,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IMeeting[]> {
    await this.getWorkspaceById(workspaceId, callerUserId, callerRole, universityId);

    return Meeting.find({
      workspaceId: new Types.ObjectId(workspaceId),
      universityId: new Types.ObjectId(universityId),
    }).sort({ scheduledAt: -1 });
  }

  /**
   * Get all meetings for authenticated user
   */
  public static async getMyMeetings(
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IMeeting[]> {
    const filter: Record<string, any> = {
      universityId: new Types.ObjectId(universityId),
    };

    if (callerRole === UserRole.STUDENT) {
      filter.studentId = new Types.ObjectId(callerUserId);
    } else if (callerRole === UserRole.TEACHER) {
      filter.supervisorId = new Types.ObjectId(callerUserId);
    }

    return Meeting.find(filter)
      .populate('workspaceId', 'status')
      .populate('studentId', 'firstName lastName email identifier')
      .populate('supervisorId', 'firstName lastName email identifier')
      .sort({ scheduledAt: 1 });
  }

  /**
   * Supervisor updates meeting (status, notes, link)
   */
  public static async updateMeeting(
    meetingId: string,
    supervisorUserId: string,
    callerRole: string,
    universityId: string,
    input: UpdateMeetingInput
  ): Promise<IMeeting> {
    if (!Types.ObjectId.isValid(meetingId)) {
      throw new AppError('Invalid meeting ID format', 400, 'INVALID_ID');
    }

    const meeting = await Meeting.findOne({
      _id: new Types.ObjectId(meetingId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!meeting) {
      throw new AppError('Meeting not found', 404, 'NOT_FOUND');
    }

    // Role check: Only assigned supervisor or Admin
    if (callerRole !== UserRole.ADMIN && meeting.supervisorId.toString() !== supervisorUserId) {
      throw new AppError('Only the assigned supervisor can update this meeting record', 403, 'FORBIDDEN');
    }

    if (input.status) {
      meeting.status = input.status;
      if (input.status === MeetingStatus.COMPLETED) {
        meeting.completedAt = new Date();
      }
    }

    if (input.notes !== undefined) {
      meeting.notes = input.notes;
    }

    if (input.meetingLink !== undefined) {
      meeting.meetingLink = input.meetingLink;
    }

    await meeting.save();
    return meeting;
  }
}
