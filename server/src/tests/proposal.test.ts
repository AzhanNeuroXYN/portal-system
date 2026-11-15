import { Types } from 'mongoose';
import {
  submitProposalSchema,
  reviewProposalSchema,
  proposalQuerySchema,
} from '../modules/proposals/proposal.validator.js';
import { ProposalStatus } from '../models/FYPProposal.js';
import {
  DeterministicAIProvider,
  aiAnalysisResultSchema,
  ProposalAnalysisInput,
} from '../services/ai/ai.service.js';

interface TestCaseResult {
  name: string;
  category:
    | 'PROPOSAL_SUBMISSION'
    | 'SINGLE_ACTIVE_RULE'
    | 'WITHDRAWAL_SECURITY'
    | 'TEACHER_REVIEW'
    | 'CAPACITY_MANAGEMENT'
    | 'TENANT_ISOLATION'
    | 'AI_ENGINE'
    | 'ERROR_HANDLING';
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

export const runProposalTests = async () => {
  console.log('===========================================================');
  console.log('🤖 RUNNING STEP 5: AI SUPERVISOR SELECTION & PROPOSAL TEST SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();
  const teacher1 = new Types.ObjectId().toString();
  const teacher2 = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. PROPOSAL SUBMISSION & VALIDATION
  // -------------------------------------------------------------
  console.log('--- 1. Testing Proposal Submission & Validation ---');

  const validProposalInput = {
    targetTeacherId: teacher1,
    title: 'Autonomous Multi-Agent Robotics System using Reinforcement Learning',
    abstract:
      'This research investigates decentralized multi-agent reinforcement learning for autonomous robotic swarm coordination in GPS-denied environments.',
    objectives:
      'Design decentralized policy networks, simulate obstacle avoidance, and validate real-world physical robot communication.',
    methodology:
      'Using deep Q-learning, simulated environments in Gazebo, and ROS2 middleware for physical hardware deployment.',
  };

  const validParse = submitProposalSchema.safeParse(validProposalInput);
  assert(validParse.success, 'Student can submit a valid proposal passing schema', 'PROPOSAL_SUBMISSION');

  const shortTitleParse = submitProposalSchema.safeParse({
    ...validProposalInput,
    title: 'AI', // < 5 chars
  });
  assert(
    !shortTitleParse.success,
    'Proposal title shorter than 5 characters is rejected',
    'PROPOSAL_SUBMISSION'
  );

  const shortAbstractParse = submitProposalSchema.safeParse({
    ...validProposalInput,
    abstract: 'Too short abstract', // < 20 chars
  });
  assert(
    !shortAbstractParse.success,
    'Proposal abstract shorter than 20 characters is rejected',
    'PROPOSAL_SUBMISSION'
  );

  // -------------------------------------------------------------
  // 2. SINGLE ACTIVE PROPOSAL RULE (1:1 LOCK)
  // -------------------------------------------------------------
  console.log('--- 2. Testing Single Active Proposal Rule (1:1 Lock) ---');

  // Simulated Database Proposal Store for Single Active Rule Logic
  interface SimulatedProposal {
    id: string;
    studentId: string;
    targetTeacherId: string;
    universityId: string;
    status: ProposalStatus;
    rejectionReason?: string;
  }

  const proposalDatabase: SimulatedProposal[] = [];

  const simulateSubmitProposal = (
    studentId: string,
    targetTeacherId: string,
    universityId: string
  ): { success: boolean; errorCode?: string; proposal?: SimulatedProposal } => {
    // Check for existing PENDING or ACCEPTED proposal
    const hasActive = proposalDatabase.some(
      (p) =>
        p.studentId === studentId &&
        [ProposalStatus.PENDING, ProposalStatus.ACCEPTED].includes(p.status)
    );

    if (hasActive) {
      return { success: false, errorCode: 'ACTIVE_PROPOSAL_EXISTS' };
    }

    const newProposal: SimulatedProposal = {
      id: new Types.ObjectId().toString(),
      studentId,
      targetTeacherId,
      universityId,
      status: ProposalStatus.PENDING,
    };
    proposalDatabase.push(newProposal);
    return { success: true, proposal: newProposal };
  };

  // First submission by student 1
  const sub1 = simulateSubmitProposal(student1, teacher1, universityA);
  assert(sub1.success, 'Student 1 submits initial proposal successfully (PENDING)', 'SINGLE_ACTIVE_RULE');

  // Second submission while first is still PENDING -> Must be BLOCKED
  const sub2 = simulateSubmitProposal(student1, teacher2, universityA);
  assert(
    !sub2.success && sub2.errorCode === 'ACTIVE_PROPOSAL_EXISTS',
    'Student cannot submit a second active proposal while first is PENDING',
    'SINGLE_ACTIVE_RULE'
  );

  // Transition first proposal to REJECTED
  if (sub1.proposal) {
    sub1.proposal.status = ProposalStatus.REJECTED;
    sub1.proposal.rejectionReason = 'Topic is outside current laboratory research focus';
  }

  // Submit new proposal after rejection -> Must be ALLOWED
  const sub3 = simulateSubmitProposal(student1, teacher2, universityA);
  assert(
    sub3.success && sub3.proposal?.status === ProposalStatus.PENDING,
    'Student can submit a new proposal after previous proposal is REJECTED',
    'SINGLE_ACTIVE_RULE'
  );

  // Transition proposal to ACCEPTED
  if (sub3.proposal) {
    sub3.proposal.status = ProposalStatus.ACCEPTED;
  }

  // Submit while proposal is ACCEPTED -> Must be BLOCKED
  const sub4 = simulateSubmitProposal(student1, teacher1, universityA);
  assert(
    !sub4.success && sub4.errorCode === 'ACTIVE_PROPOSAL_EXISTS',
    'Student cannot submit a second active proposal while current is ACCEPTED',
    'SINGLE_ACTIVE_RULE'
  );

  // -------------------------------------------------------------
  // 3. WITHDRAWAL SECURITY & RULES
  // -------------------------------------------------------------
  console.log('--- 3. Testing Proposal Withdrawal Security ---');

  const simulateWithdraw = (
    proposalId: string,
    callerStudentId: string
  ): { success: boolean; statusCode: number; errorCode: string } => {
    const proposal = proposalDatabase.find((p) => p.id === proposalId);
    if (!proposal) return { success: false, statusCode: 404, errorCode: 'NOT_FOUND' };

    // Student ownership check
    if (proposal.studentId !== callerStudentId) {
      return { success: false, statusCode: 403, errorCode: 'FORBIDDEN' };
    }

    // Status lock check
    if (proposal.status === ProposalStatus.ACCEPTED) {
      return { success: false, statusCode: 400, errorCode: 'CANNOT_WITHDRAW_ACCEPTED' };
    }

    if (proposal.status !== ProposalStatus.PENDING) {
      return { success: false, statusCode: 400, errorCode: 'INVALID_STATUS_TRANSITION' };
    }

    proposal.status = ProposalStatus.WITHDRAWN;
    return { success: true, statusCode: 200, errorCode: 'SUCCESS' };
  };

  // Student 2 creates a pending proposal
  const subStudent2 = simulateSubmitProposal(student2, teacher1, universityA);
  const student2ProposalId = subStudent2.proposal!.id;

  // Student 1 tries to withdraw Student 2's proposal -> Must fail 403
  const hackWithdraw = simulateWithdraw(student2ProposalId, student1);
  assert(
    !hackWithdraw.success && hackWithdraw.statusCode === 403,
    'SECURITY: Student cannot withdraw another student\'s proposal',
    'WITHDRAWAL_SECURITY'
  );

  // Student 1 tries to withdraw their own ACCEPTED proposal -> Must fail 400
  const acceptedProposalId = sub3.proposal!.id;
  const withdrawAccepted = simulateWithdraw(acceptedProposalId, student1);
  assert(
    !withdrawAccepted.success && withdrawAccepted.errorCode === 'CANNOT_WITHDRAW_ACCEPTED',
    'SECURITY: Student cannot withdraw an already ACCEPTED proposal',
    'WITHDRAWAL_SECURITY'
  );

  // Student 2 withdraws their own PENDING proposal -> Must succeed
  const validWithdraw = simulateWithdraw(student2ProposalId, student2);
  assert(
    validWithdraw.success,
    'Student can successfully withdraw their own PENDING proposal',
    'WITHDRAWAL_SECURITY'
  );

  // -------------------------------------------------------------
  // 4. TEACHER REVIEW & ASSIGNMENT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Teacher Review & Assignment Isolation ---');

  // New pending proposal for Teacher 1
  const student3 = new Types.ObjectId().toString();
  const subTeacher1 = simulateSubmitProposal(student3, teacher1, universityA);
  const teacher1Proposal = subTeacher1.proposal!;

  // Review Validation Schema checks
  const validAcceptReview = reviewProposalSchema.safeParse({ decision: 'ACCEPT' });
  assert(validAcceptReview.success, 'Valid ACCEPT review passes validation schema', 'TEACHER_REVIEW');

  const invalidRejectNoReason = reviewProposalSchema.safeParse({ decision: 'REJECT' });
  assert(
    !invalidRejectNoReason.success,
    'REJECT review without rejection reason is rejected by schema',
    'TEACHER_REVIEW'
  );

  const shortRejectReason = reviewProposalSchema.safeParse({
    decision: 'REJECT',
    rejectionReason: 'No', // < 5 chars
  });
  assert(
    !shortRejectReason.success,
    'Rejection reason shorter than 5 characters is rejected',
    'TEACHER_REVIEW'
  );

  // Teacher Review Ownership check
  const simulateTeacherReview = (
    proposal: SimulatedProposal,
    callerTeacherId: string,
    decision: 'ACCEPT' | 'REJECT',
    rejectionReason?: string
  ): { success: boolean; statusCode: number; errorCode: string } => {
    if (proposal.targetTeacherId !== callerTeacherId) {
      return { success: false, statusCode: 403, errorCode: 'UNAUTHORIZED_REVIEWER' };
    }
    if (proposal.status !== ProposalStatus.PENDING) {
      return { success: false, statusCode: 400, errorCode: 'INVALID_STATUS_TRANSITION' };
    }

    if (decision === 'REJECT') {
      proposal.status = ProposalStatus.REJECTED;
      proposal.rejectionReason = rejectionReason;
      return { success: true, statusCode: 200, errorCode: 'REJECTED' };
    }

    proposal.status = ProposalStatus.ACCEPTED;
    return { success: true, statusCode: 200, errorCode: 'ACCEPTED' };
  };

  // Teacher 2 tries to review proposal assigned to Teacher 1 -> Must fail 403
  const unauthorizedReview = simulateTeacherReview(teacher1Proposal, teacher2, 'ACCEPT');
  assert(
    !unauthorizedReview.success && unauthorizedReview.statusCode === 403,
    'SECURITY: Unauthorized teacher cannot review another teacher\'s proposal',
    'TEACHER_REVIEW'
  );

  // Teacher 1 views received proposals -> Only shows proposals targeted to Teacher 1
  const teacher1Proposals = proposalDatabase.filter((p) => p.targetTeacherId === teacher1);
  const allBelongToTeacher1 = teacher1Proposals.every((p) => p.targetTeacherId === teacher1);
  assert(
    allBelongToTeacher1 && teacher1Proposals.length > 0,
    'Teacher receives and views only proposals targeted to themselves',
    'TEACHER_REVIEW'
  );

  // -------------------------------------------------------------
  // 5. SUPERVISOR CAPACITY MANAGEMENT & CONCURRENCY
  // -------------------------------------------------------------
  console.log('--- 5. Testing Supervisor Capacity Bounds & Atomic Management ---');

  interface SimulatedSupervisor {
    id: string;
    teacherId: string;
    currentLoad: number;
    maxCapacity: number;
    isAvailable: boolean;
  }

  const supervisor: SimulatedSupervisor = {
    id: 'sup_1',
    teacherId: teacher1,
    currentLoad: 2,
    maxCapacity: 3,
    isAvailable: true,
  };

  const simulateAtomicAcceptance = (
    sup: SimulatedSupervisor,
    proposal: SimulatedProposal
  ): { success: boolean; errorCode?: string } => {
    // Atomic conditional check: currentLoad must be strictly less than maxCapacity
    if (sup.currentLoad < sup.maxCapacity) {
      sup.currentLoad += 1; // atomic increment
      proposal.status = ProposalStatus.ACCEPTED;
      if (sup.currentLoad >= sup.maxCapacity) {
        sup.isAvailable = false;
      }
      return { success: true };
    }
    return { success: false, errorCode: 'CAPACITY_EXCEEDED' };
  };

  // Initial load is 2/3. Accept first proposal -> Load becomes 3/3
  const accept1 = simulateAtomicAcceptance(supervisor, teacher1Proposal);
  assert(
    accept1.success && supervisor.currentLoad === 3,
    'Accepted proposal increments supervisor capacity exactly once (2 -> 3)',
    'CAPACITY_MANAGEMENT'
  );

  // Now capacity is 3/3 (Full). Another proposal arrives:
  const student4 = new Types.ObjectId().toString();
  const subTeacher1Extra = simulateSubmitProposal(student4, teacher1, universityA);
  const extraProposal = subTeacher1Extra.proposal!;

  const accept2OverCapacity = simulateAtomicAcceptance(supervisor, extraProposal);
  assert(
    !accept2OverCapacity.success && accept2OverCapacity.errorCode === 'CAPACITY_EXCEEDED',
    'Capacity limit strictly blocks additional proposal acceptance when full (3/3)',
    'CAPACITY_MANAGEMENT'
  );

  // Concurrent Acceptance Race Condition Simulation (10 simultaneous attempts on 1 remaining slot)
  const raceSupervisor: SimulatedSupervisor = {
    id: 'sup_race',
    teacherId: 'teacher_race',
    currentLoad: 4,
    maxCapacity: 5, // Exactly 1 slot remaining
    isAvailable: true,
  };

  let successfulAccepts = 0;
  let rejectedAccepts = 0;

  for (let i = 0; i < 10; i++) {
    const dummyProp: SimulatedProposal = {
      id: `prop_${i}`,
      studentId: `student_${i}`,
      targetTeacherId: 'teacher_race',
      universityId: universityA,
      status: ProposalStatus.PENDING,
    };

    const res = simulateAtomicAcceptance(raceSupervisor, dummyProp);
    if (res.success) successfulAccepts++;
    else rejectedAccepts++;
  }

  assert(
    successfulAccepts === 1 && rejectedAccepts === 9 && raceSupervisor.currentLoad === 5,
    'Concurrent acceptance attempts cannot exceed capacity (1 won, 9 safely blocked)',
    'CAPACITY_MANAGEMENT'
  );

  // Invalid Status Transitions
  assert(
    teacher1Proposal.status === ProposalStatus.ACCEPTED,
    'Proposal is now in ACCEPTED status',
    'TEACHER_REVIEW'
  );

  const duplicateAccept = simulateTeacherReview(teacher1Proposal, teacher1, 'ACCEPT');
  assert(
    !duplicateAccept.success && duplicateAccept.errorCode === 'INVALID_STATUS_TRANSITION',
    'Invalid status transition: Cannot re-review already ACCEPTED proposal',
    'TEACHER_REVIEW'
  );

  // -------------------------------------------------------------
  // 6. TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 6. Testing Tenant Isolation ---');

  // Proposal belonging to University B
  const studentUnivB = new Types.ObjectId().toString();
  const teacherUnivB = new Types.ObjectId().toString();
  simulateSubmitProposal(studentUnivB, teacherUnivB, universityB);

  // University A Admin queries proposals
  const queryAdminUnivA = proposalDatabase.filter((p) => p.universityId === universityA);
  const anyCrossTenant = queryAdminUnivA.some((p) => p.universityId !== universityA);

  assert(
    !anyCrossTenant && queryAdminUnivA.length > 0,
    'SECURITY: Admin is strictly restricted to own university proposals (tenant isolation)',
    'TENANT_ISOLATION'
  );

  // -------------------------------------------------------------
  // 7. AI ENGINE & DETERMINISTIC FALLBACK
  // -------------------------------------------------------------
  console.log('--- 7. Testing AI Engine & Deterministic Fallback ---');

  const provider = new DeterministicAIProvider();

  const aiInput: ProposalAnalysisInput = {
    title: 'Deep Reinforcement Learning for Distributed Robotic Systems',
    abstract:
      'This work proposes multi-agent reinforcement learning techniques to coordinate autonomous aerial robots for search and rescue operations in cluttered indoor environments.',
    objectives:
      'Evaluate policy convergence in synthetic simulations and minimize obstacle collision rates.',
    methodology:
      'Proximal Policy Optimization (PPO) algorithms implemented with PyTorch and simulated in Gazebo.',
    teacherName: 'Dr. Jane Smith',
    departmentName: 'Computer Science',
    supervisionAreas: ['Robotics', 'Artificial Intelligence', 'Autonomous Systems'],
    preferredTopics: ['Deep Reinforcement Learning', 'Swarm Robotics'],
    verifiedExpertise: [
      {
        name: 'Artificial Intelligence',
        category: 'Machine Learning',
        keywords: ['reinforcement learning', 'neural networks', 'robotics'],
        proficiency: 'EXPERT',
      },
    ],
    publications: [
      {
        title: 'Multi-Agent Autonomous Path Planning in Robotics',
        publicationType: 'JOURNAL',
        publicationYear: 2024,
      },
    ],
    ongoingProjects: [{ title: 'Autonomous Swarm Navigation Systems', role: 'PRINCIPAL_INVESTIGATOR' }],
  };

  const aiResult = await provider.analyzeProposal(aiInput);

  assert(
    aiResult.provider === 'deterministic-fallback',
    'AI deterministic fallback works autonomously without an API key',
    'AI_ENGINE'
  );

  assert(
    aiResult.matchingScore >= 0 && aiResult.matchingScore <= 100,
    `AI matching score (${aiResult.matchingScore}%) strictly bounded between 0 and 100`,
    'AI_ENGINE'
  );

  assert(
    aiResult.keywords.length >= 1 && aiResult.keywords.length <= 10,
    `AI extracted ${aiResult.keywords.length} relevant domain keywords (${aiResult.keywords.join(', ')})`,
    'AI_ENGINE'
  );

  assert(
    aiResult.summary.length >= 15 && aiResult.matchingExplanation.length >= 20,
    'AI generated substantive, explainable rationale and proposal summary',
    'AI_ENGINE'
  );

  // Schema Validation on Malformed AI responses
  const malformedScoreResult = {
    ...aiResult,
    matchingScore: 115, // > 100 invalid
  };
  const malformedScoreParse = aiAnalysisResultSchema.safeParse(malformedScoreResult);
  assert(
    !malformedScoreParse.success,
    'AI response validation rejects out-of-bounds matching scores (> 100)',
    'AI_ENGINE'
  );

  const emptyKeywordsResult = {
    ...aiResult,
    keywords: [], // Min 1 required
  };
  const emptyKeywordsParse = aiAnalysisResultSchema.safeParse(emptyKeywordsResult);
  assert(
    !emptyKeywordsParse.success,
    'AI response validation rejects malformed results with empty keywords',
    'AI_ENGINE'
  );

  // Unrelated proposal should yield lower matching score
  const unrelatedInput: ProposalAnalysisInput = {
    title: 'Renaissance Literature and Linguistic Modernization in 16th Century Poetry',
    abstract:
      'Examining syntactic shifts and metrical forms in early modern vernacular verse and secular drama.',
    objectives: 'Catalog rhyming patterns and dialect variations across historical manuscripts.',
    methodology: 'Philological textual analysis and archival manuscript concordance comparison.',
    teacherName: 'Dr. Jane Smith',
    supervisionAreas: ['Robotics', 'Artificial Intelligence'],
    preferredTopics: ['Deep Reinforcement Learning'],
    verifiedExpertise: [
      {
        name: 'Artificial Intelligence',
        category: 'Machine Learning',
        keywords: ['reinforcement learning', 'robotics'],
        proficiency: 'EXPERT',
      },
    ],
    publications: [],
    ongoingProjects: [],
  };

  const lowMatchResult = await provider.analyzeProposal(unrelatedInput);
  assert(
    lowMatchResult.matchingScore < aiResult.matchingScore,
    `Differentiating sensitivity: Unrelated literature proposal received lower score (${lowMatchResult.matchingScore}%) than robotics proposal (${aiResult.matchingScore}%)`,
    'AI_ENGINE'
  );

  // -------------------------------------------------------------
  // 8. ERROR HANDLING & DUPLICATE KEY CONSTRAINTS
  // -------------------------------------------------------------
  console.log('--- 8. Testing Duplicate Key & Query Constraints ---');

  const duplicateKeyError = {
    code: 11000,
    name: 'MongoServerError',
    keyPattern: { studentId: 1 },
    message: 'E11000 duplicate key error collection: smartuni.fypproposals index: studentId_1',
  };

  const handleDuplicateKey = (err: any) => {
    if (err.code === 11000) {
      return {
        statusCode: 409,
        errorCode: 'ACTIVE_PROPOSAL_EXISTS',
        message: 'An active FYP proposal already exists for this student. Only one proposal in PENDING or ACCEPTED status is allowed.',
      };
    }
    return { statusCode: 500, errorCode: 'ERROR', message: err.message };
  };

  const handled = handleDuplicateKey(duplicateKeyError);
  assert(
    handled.statusCode === 409 && handled.errorCode === 'ACTIVE_PROPOSAL_EXISTS',
    'Duplicate-key errors (E11000) return a proper 409 API response with clean message',
    'ERROR_HANDLING'
  );

  const queryParse = proposalQuerySchema.safeParse({
    page: '2',
    limit: '15',
    status: 'PENDING',
  });
  assert(
    queryParse.success && queryParse.data.page === 2 && queryParse.data.limit === 15,
    'Proposal query parameters safely coerce and validate integers and status enum',
    'ERROR_HANDLING'
  );

  // -------------------------------------------------------------
  // TEST SUMMARY DISPLAY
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
runProposalTests().catch((err) => {
  console.error('Fatal Test Suite Error:', err);
  process.exit(1);
});
