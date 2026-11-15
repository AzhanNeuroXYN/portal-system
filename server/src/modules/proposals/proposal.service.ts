import { Types, FilterQuery } from 'mongoose';
import { FYPProposal, IFYPProposal, ProposalStatus } from '../../models/FYPProposal.js';
import { ProjectWorkspace, WorkspaceStatus } from '../../models/ProjectWorkspace.js';
import { SupervisorProfile } from '../../models/SupervisorProfile.js';
import { TeacherProfile } from '../../models/TeacherProfile.js';
import { ResearchExpertise } from '../../models/ResearchExpertise.js';
import { ResearchPublication } from '../../models/ResearchPublication.js';
import { ResearchProject } from '../../models/ResearchProject.js';
import { User } from '../../models/User.js';
import { Department } from '../../models/Department.js';
import { AIService } from '../../services/ai/ai.service.js';
import { AppError } from '../../utils/AppError.js';
import { UserRole } from '../../constants/roles.js';
import { VerificationStatus } from '../../constants/teacher.js';
import { SubmitProposalInput, ReviewProposalInput, ProposalQueryInput } from './proposal.validator.js';

export class ProposalService {
  /**
   * Submit a new FYP proposal with Single Active Proposal constraint enforcement
   * and automated AI supervisor compatibility analysis.
   */
  public static async submitProposal(
    studentUserId: string,
    universityId: string,
    input: SubmitProposalInput
  ): Promise<IFYPProposal> {
    const studentObjId = new Types.ObjectId(studentUserId);
    const universityObjId = new Types.ObjectId(universityId);
    const teacherObjId = new Types.ObjectId(input.targetTeacherId);

    // 1. Single Active Proposal Check (Service-level)
    const existingActive = await FYPProposal.findOne({
      studentId: studentObjId,
      status: { $in: [ProposalStatus.PENDING, ProposalStatus.ACCEPTED] },
    });

    if (existingActive) {
      throw new AppError(
        `You already have an active FYP proposal (${existingActive.status}: "${existingActive.title}"). ` +
          `A student may only have one active proposal at a time. Withdraw or await conclusion before submitting a new one.`,
        409,
        'ACTIVE_PROPOSAL_EXISTS'
      );
    }

    // 2. Validate Target Teacher Existence, Role, and Tenant
    const teacherUser = await User.findOne({
      _id: teacherObjId,
      universityId: universityObjId,
      role: UserRole.TEACHER,
    });

    if (!teacherUser) {
      throw new AppError(
        'Target faculty supervisor does not exist or does not belong to your university',
        404,
        'TEACHER_NOT_FOUND'
      );
    }

    // 3. Check Supervisor Profile Eligibility and Availability
    const supervisorProfile = await SupervisorProfile.findOne({
      userId: teacherObjId,
      universityId: universityObjId,
    });

    if (!supervisorProfile) {
      throw new AppError(
        'Target teacher has not registered as an FYP supervisor',
        400,
        'NOT_A_SUPERVISOR'
      );
    }

    if (!supervisorProfile.isActive || supervisorProfile.supervisorStatus !== VerificationStatus.VERIFIED) {
      throw new AppError(
        'Target supervisor is not currently verified for academic supervision',
        400,
        'SUPERVISOR_NOT_VERIFIED'
      );
    }

    if (!supervisorProfile.isAvailableForSupervision) {
      throw new AppError(
        'Target supervisor is currently not accepting new project proposals',
        400,
        'SUPERVISOR_UNAVAILABLE'
      );
    }

    if (supervisorProfile.currentSupervisionLoad >= supervisorProfile.maximumSupervisionCapacity) {
      throw new AppError(
        `Target supervisor has reached maximum intake capacity (${supervisorProfile.maximumSupervisionCapacity}/${supervisorProfile.maximumSupervisionCapacity} active projects)`,
        400,
        'CAPACITY_EXCEEDED'
      );
    }

    // 4. Gather Teacher Research Profile for Explainable AI Matching
    const [_teacherProfile, expertises, publications, projects, department] = await Promise.all([
      TeacherProfile.findOne({ userId: teacherObjId, universityId: universityObjId }),
      ResearchExpertise.find({ userId: teacherObjId }),
      ResearchPublication.find({
        teacherProfileId: supervisorProfile.teacherProfileId,
        verificationStatus: VerificationStatus.VERIFIED,
      }),
      ResearchProject.find({ teacherProfileId: supervisorProfile.teacherProfileId, status: 'ONGOING' }),
      Department.findById(input.departmentId || supervisorProfile.departmentId),
    ]);

    // 5. Conduct AI Semantic Analysis (Using provider architecture with deterministic fallback)
    const aiAnalysis = await AIService.analyzeProposal({
      title: input.title,
      abstract: input.abstract,
      objectives: input.objectives,
      methodology: input.methodology,
      teacherName: `${teacherUser.firstName} ${teacherUser.lastName}`,
      departmentName: department?.name,
      supervisionAreas: supervisorProfile.supervisionAreas || [],
      preferredTopics: supervisorProfile.preferredResearchTopics || [],
      verifiedExpertise: expertises.map((e) => ({
        name: e.expertiseName,
        category: e.category,
        keywords: e.researchKeywords,
        proficiency: e.proficiencyLevel,
      })),
      publications: publications.map((p) => ({
        title: p.title,
        publicationType: p.publicationType,
        publicationYear: p.publicationYear,
      })),
      ongoingProjects: projects.map((pr) => ({
        title: pr.title,
        role: pr.role,
      })),
    });

    // 6. Persist Proposal with Concurrency Protection
    try {
      const proposal = await FYPProposal.create({
        studentId: studentObjId,
        targetTeacherId: teacherObjId,
        universityId: universityObjId,
        departmentId: input.departmentId
          ? new Types.ObjectId(input.departmentId)
          : supervisorProfile.departmentId,
        programId: input.programId ? new Types.ObjectId(input.programId) : undefined,
        academicSemesterId: input.academicSemesterId
          ? new Types.ObjectId(input.academicSemesterId)
          : undefined,
        title: input.title,
        abstract: input.abstract,
        objectives: input.objectives,
        methodology: input.methodology,
        status: ProposalStatus.PENDING,
        aiAnalysis,
      });

      return proposal;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new AppError(
          'An active FYP proposal already exists for this student. Only one proposal in PENDING or ACCEPTED status is allowed.',
          409,
          'ACTIVE_PROPOSAL_EXISTS'
        );
      }
      throw error;
    }
  }

  /**
   * Retrieve all proposals submitted by the authenticated student.
   */
  public static async getMyProposals(studentUserId: string, universityId: string): Promise<IFYPProposal[]> {
    return FYPProposal.find({
      studentId: new Types.ObjectId(studentUserId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('targetTeacherId', 'firstName lastName email identifier')
      .populate('departmentId', 'name code')
      .populate('programId', 'name code')
      .sort({ createdAt: -1 });
  }

  /**
   * Retrieve proposals assigned to the authenticated teacher with pagination & filtering.
   */
  public static async getReceivedProposals(
    teacherUserId: string,
    universityId: string,
    query: ProposalQueryInput
  ): Promise<{
    proposals: IFYPProposal[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    supervisorStats: {
      currentLoad: number;
      maxCapacity: number;
      isAvailable: boolean;
    } | null;
  }> {
    const filter: FilterQuery<IFYPProposal> = {
      targetTeacherId: new Types.ObjectId(teacherUserId),
      universityId: new Types.ObjectId(universityId),
    };

    if (query.status) {
      filter.status = query.status;
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(50, query.limit || 10));
    const skip = (page - 1) * limit;

    const [proposals, total, supervisor] = await Promise.all([
      FYPProposal.find(filter)
        .populate('studentId', 'firstName lastName email identifier')
        .populate('departmentId', 'name code')
        .populate('programId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      FYPProposal.countDocuments(filter),
      SupervisorProfile.findOne({
        userId: new Types.ObjectId(teacherUserId),
        universityId: new Types.ObjectId(universityId),
      }),
    ]);

    return {
      proposals,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      supervisorStats: supervisor
        ? {
            currentLoad: supervisor.currentSupervisionLoad,
            maxCapacity: supervisor.maximumSupervisionCapacity,
            isAvailable: supervisor.isAvailableForSupervision,
          }
        : null,
    };
  }

  /**
   * Teacher reviews an assigned pending proposal (ACCEPT or REJECT).
   * Atomically verifies capacity bounds on acceptance to prevent race condition over-allocation.
   */
  public static async reviewProposal(
    proposalId: string,
    teacherUserId: string,
    universityId: string,
    input: ReviewProposalInput
  ): Promise<IFYPProposal> {
    if (!Types.ObjectId.isValid(proposalId)) {
      throw new AppError('Invalid proposal ID format', 400, 'INVALID_ID');
    }

    const proposal = await FYPProposal.findOne({
      _id: new Types.ObjectId(proposalId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!proposal) {
      throw new AppError('Proposal not found in your university', 404, 'NOT_FOUND');
    }

    // Security check: Only the designated supervisor can review
    if (proposal.targetTeacherId.toString() !== teacherUserId) {
      throw new AppError(
        'Unauthorized: Only the assigned supervisor can review this proposal',
        403,
        'UNAUTHORIZED_REVIEWER'
      );
    }

    if (proposal.status !== ProposalStatus.PENDING) {
      throw new AppError(
        `Cannot review proposal. Proposal is currently in '${proposal.status}' status (only PENDING proposals can be reviewed).`,
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }

    if (input.decision === 'REJECT') {
      if (!input.rejectionReason || input.rejectionReason.trim().length < 5) {
        throw new AppError(
          'A constructive rejection reason of at least 5 characters is required',
          400,
          'REJECTION_REASON_REQUIRED'
        );
      }

      proposal.status = ProposalStatus.REJECTED;
      proposal.rejectionReason = input.rejectionReason.trim();
      proposal.reviewedAt = new Date();
      proposal.reviewedBy = new Types.ObjectId(teacherUserId);

      await proposal.save();
      return proposal;
    }

    if (input.decision === 'ACCEPT') {
      // 1. Check current capacity
      const supervisor = await SupervisorProfile.findOne({
        userId: new Types.ObjectId(teacherUserId),
        universityId: new Types.ObjectId(universityId),
      });

      if (!supervisor) {
        throw new AppError('Supervisor profile not found', 404, 'SUPERVISOR_NOT_FOUND');
      }

      if (supervisor.currentSupervisionLoad >= supervisor.maximumSupervisionCapacity) {
        throw new AppError(
          `Cannot accept proposal. Maximum supervision capacity (${supervisor.maximumSupervisionCapacity} projects) has been reached.`,
          400,
          'CAPACITY_EXCEEDED'
        );
      }

      // 2. Concurrency-Safe Atomic Conditional Increment
      const updatedSupervisor = await SupervisorProfile.findOneAndUpdate(
        {
          _id: supervisor._id,
          $expr: { $lt: ['$currentSupervisionLoad', '$maximumSupervisionCapacity'] },
        },
        {
          $inc: { currentSupervisionLoad: 1 },
        },
        { new: true }
      );

      if (!updatedSupervisor) {
        throw new AppError(
          'Supervision capacity was just exhausted by a simultaneous acceptance. Unable to accept.',
          409,
          'CAPACITY_EXCEEDED'
        );
      }

      // 3. Mark proposal as ACCEPTED
      proposal.status = ProposalStatus.ACCEPTED;
      proposal.reviewedAt = new Date();
      proposal.reviewedBy = new Types.ObjectId(teacherUserId);
      proposal.rejectionReason = undefined;

      await proposal.save();

      // 4. Automatically generate Project Workspace for student and teacher (Step 6)
      await ProjectWorkspace.findOneAndUpdate(
        { proposalId: proposal._id },
        {
          proposalId: proposal._id,
          studentId: proposal.studentId,
          supervisorId: new Types.ObjectId(teacherUserId),
          universityId: new Types.ObjectId(universityId),
          status: WorkspaceStatus.IN_PROGRESS,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      return proposal;
    }

    throw new AppError('Invalid decision value', 400, 'INVALID_DECISION');
  }

  /**
   * Student withdraws their own pending proposal.
   */
  public static async withdrawProposal(
    proposalId: string,
    studentUserId: string,
    universityId: string
  ): Promise<IFYPProposal> {
    if (!Types.ObjectId.isValid(proposalId)) {
      throw new AppError('Invalid proposal ID format', 400, 'INVALID_ID');
    }

    const proposal = await FYPProposal.findOne({
      _id: new Types.ObjectId(proposalId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!proposal) {
      throw new AppError('Proposal not found', 404, 'NOT_FOUND');
    }

    // Security check: Only the proposal owner can withdraw
    if (proposal.studentId.toString() !== studentUserId) {
      throw new AppError('Unauthorized: You cannot withdraw another student\'s proposal', 403, 'FORBIDDEN');
    }

    if (proposal.status === ProposalStatus.ACCEPTED) {
      throw new AppError(
        'Accepted proposals cannot be withdrawn directly. Please contact your supervisor or academic department.',
        400,
        'CANNOT_WITHDRAW_ACCEPTED'
      );
    }

    if (proposal.status !== ProposalStatus.PENDING) {
      throw new AppError(
        `Cannot withdraw proposal with status '${proposal.status}'. Only PENDING proposals can be withdrawn.`,
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }

    proposal.status = ProposalStatus.WITHDRAWN;
    await proposal.save();

    return proposal;
  }

  /**
   * Authorized completion workflow (releasing supervisor capacity)
   */
  public static async completeProposal(
    proposalId: string,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IFYPProposal> {
    if (!Types.ObjectId.isValid(proposalId)) {
      throw new AppError('Invalid proposal ID format', 400, 'INVALID_ID');
    }

    const proposal = await FYPProposal.findOne({
      _id: new Types.ObjectId(proposalId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!proposal) {
      throw new AppError('Proposal not found', 404, 'NOT_FOUND');
    }

    // Role check: Only admin or assigned teacher can mark completed
    if (callerRole !== UserRole.ADMIN && proposal.targetTeacherId.toString() !== callerUserId) {
      throw new AppError(
        'Unauthorized: Only administrators or the assigned supervisor can complete a project proposal',
        403,
        'FORBIDDEN'
      );
    }

    if (proposal.status !== ProposalStatus.ACCEPTED) {
      throw new AppError(
        `Cannot complete proposal with status '${proposal.status}'. Only ACCEPTED proposals can be transitioned to COMPLETED.`,
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }

    // Atomic decrement of supervisor load (floor at 0)
    await SupervisorProfile.updateOne(
      {
        userId: proposal.targetTeacherId,
        universityId: new Types.ObjectId(universityId),
        currentSupervisionLoad: { $gt: 0 },
      },
      {
        $inc: { currentSupervisionLoad: -1 },
      }
    );

    proposal.status = ProposalStatus.COMPLETED;
    await proposal.save();

    return proposal;
  }

  /**
   * University-wide administrative proposal monitoring with filters and tenant isolation.
   */
  public static async getAdminProposals(
    universityId: string,
    query: ProposalQueryInput
  ): Promise<{
    proposals: IFYPProposal[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const filter: FilterQuery<IFYPProposal> = {
      universityId: new Types.ObjectId(universityId),
    };

    if (query.status) {
      filter.status = query.status;
    }
    if (query.departmentId) {
      filter.departmentId = new Types.ObjectId(query.departmentId);
    }
    if (query.targetTeacherId) {
      filter.targetTeacherId = new Types.ObjectId(query.targetTeacherId);
    }
    if (query.search) {
      filter.title = { $regex: query.search, $options: 'i' };
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(50, query.limit || 10));
    const skip = (page - 1) * limit;

    const [proposals, total] = await Promise.all([
      FYPProposal.find(filter)
        .populate('studentId', 'firstName lastName email identifier')
        .populate('targetTeacherId', 'firstName lastName email identifier')
        .populate('departmentId', 'name code')
        .populate('programId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      FYPProposal.countDocuments(filter),
    ]);

    return {
      proposals,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get single proposal by ID with role-based access validation.
   */
  public static async getProposalById(
    proposalId: string,
    callerUserId: string,
    callerRole: string,
    universityId: string
  ): Promise<IFYPProposal> {
    if (!Types.ObjectId.isValid(proposalId)) {
      throw new AppError('Invalid proposal ID format', 400, 'INVALID_ID');
    }

    const proposal = await FYPProposal.findOne({
      _id: new Types.ObjectId(proposalId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('studentId', 'firstName lastName email identifier')
      .populate('targetTeacherId', 'firstName lastName email identifier')
      .populate('departmentId', 'name code')
      .populate('programId', 'name code');

    if (!proposal) {
      throw new AppError('Proposal not found in your university', 404, 'NOT_FOUND');
    }

    // Role-based authorization
    if (callerRole === UserRole.STUDENT && proposal.studentId._id.toString() !== callerUserId) {
      throw new AppError('Unauthorized access to proposal', 403, 'FORBIDDEN');
    }

    if (callerRole === UserRole.TEACHER && proposal.targetTeacherId._id.toString() !== callerUserId) {
      throw new AppError('Unauthorized access to proposal', 403, 'FORBIDDEN');
    }

    return proposal;
  }
}
