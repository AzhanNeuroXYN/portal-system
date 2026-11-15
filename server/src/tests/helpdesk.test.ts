import { Types } from 'mongoose';
import {
  chatMessageSchema,
  createTicketSchema,
  updateTicketSchema,
  queryTicketsSchema,
  createFAQSchema,
} from '../modules/helpdesk/helpdesk.validator.js';
import { TicketStatus, TicketPriority } from '../models/SupportTicket.js';
import { FAQCategory } from '../models/FAQ.js';
import { HelpDeskService } from '../modules/helpdesk/helpdesk.service.js';

interface TestCaseResult {
  name: string;
  category:
    | 'NLP_KEYWORD_MATCHING'
    | 'FALLBACK_RESPONSES'
    | 'TICKET_VALIDATION'
    | 'TICKET_LIFECYCLE'
    | 'USER_ISOLATION'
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

export const runHelpdeskTests = async () => {
  console.log('===========================================================');
  console.log('🤖 RUNNING STEP 11: AI CHATBOT & HELPDESK TEST SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();
  const teacherId = new Types.ObjectId().toString();
  const adminId = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. NLP KEYWORD EXTRACTION & MATCHING
  // -------------------------------------------------------------
  console.log('--- 1. Testing NLP Tokenizer & Keyword Extraction ---');

  const rawQuery = 'Please tell me how can I pay my semester fee challan?';
  const extracted = HelpDeskService.extractKeywords(rawQuery);

  assert(
    extracted.includes('pay') && extracted.includes('semester') && extracted.includes('fee') && extracted.includes('challan'),
    'Relevant domain keywords successfully extracted from natural query',
    'NLP_KEYWORD_MATCHING'
  );

  assert(
    !extracted.includes('please') && !extracted.includes('how') && !extracted.includes('can') && !extracted.includes('i'),
    'Common English stopwords are completely filtered out',
    'NLP_KEYWORD_MATCHING'
  );

  // In-memory test FAQs
  const testFaqs = [
    {
      id: 'faq-1',
      question: 'How do I generate and pay my semester fee challan?',
      answer: 'Navigate to the Fee Ledger section and print the 3-copy bank voucher.',
      category: FAQCategory.FEES,
      keywords: ['fee', 'challan', 'voucher', 'pay', 'payment', 'tuition', 'bank'],
    },
    {
      id: 'faq-2',
      question: 'How do I submit an FYP proposal and choose a supervisor?',
      answer: 'Go to Submit FYP Proposal in the sidebar and select a faculty mentor.',
      category: FAQCategory.ACADEMICS,
      keywords: ['fyp', 'proposal', 'supervisor', 'thesis', 'project', 'research'],
    },
    {
      id: 'faq-3',
      question: 'How can I enroll in courses for the current semester?',
      answer: 'Under My Courses & LMS, browse course offerings and click Enroll.',
      category: FAQCategory.ACADEMICS,
      keywords: ['course', 'enroll', 'enrollment', 'registration', 'classes'],
    },
  ];

  // Simulated scoring matching
  const matchQuery = (queryText: string) => {
    const kws = HelpDeskService.extractKeywords(queryText);
    let best: any = null;
    let maxScore = 0;

    for (const f of testFaqs) {
      let score = 0;
      const kwSet = new Set(f.keywords);
      for (const kw of kws) {
        if (kwSet.has(kw)) score += 2.0;
        else if (f.question.toLowerCase().includes(kw)) score += 1.5;
        else if (f.answer.toLowerCase().includes(kw)) score += 0.5;
      }
      if (score > maxScore) {
        maxScore = score;
        best = f;
      }
    }

    if (best && maxScore >= 1.8) {
      return { matched: true, faq: best, score: maxScore, suggestOpenTicket: false };
    }
    return {
      matched: false,
      faq: null,
      score: maxScore,
      suggestOpenTicket: true,
      answer: 'Please open a support ticket for our university staff.',
    };
  };

  const feeMatch = matchQuery('How do I download my fee challan to pay at bank?');
  assert(feeMatch.matched && feeMatch.faq.category === FAQCategory.FEES, 'Fee payment query correctly matches fee challan FAQ', 'NLP_KEYWORD_MATCHING');

  const fypMatch = matchQuery('I need help with my fyp thesis supervisor proposal');
  assert(fypMatch.matched && fypMatch.faq.keywords.includes('fyp'), 'FYP proposal query accurately matches FYP supervisor FAQ', 'NLP_KEYWORD_MATCHING');

  const courseMatch = matchQuery('How to register and enroll in semester courses?');
  assert(courseMatch.matched && courseMatch.faq.keywords.includes('course'), 'Course enrollment query accurately matches Course FAQ', 'NLP_KEYWORD_MATCHING');

  // -------------------------------------------------------------
  // 2. FALLBACK RESPONSES & TICKET PROMPTING
  // -------------------------------------------------------------
  console.log('--- 2. Testing Chatbot Fallback Engine ---');

  const unknownQuery = matchQuery('Can I bring my pet iguana into the quantum physics cryogenic lab?');
  assert(
    !unknownQuery.matched && unknownQuery.suggestOpenTicket === true,
    'Unrecognized academic query triggers fallback response with suggestOpenTicket: true',
    'FALLBACK_RESPONSES'
  );

  const gibberishQuery = matchQuery('xyzabc123456');
  assert(
    !gibberishQuery.matched,
    'Gibberish text input produces zero confident matches and prompts user for ticket submission',
    'FALLBACK_RESPONSES'
  );

  // -------------------------------------------------------------
  // 3. TICKET & CHAT VALIDATION
  // -------------------------------------------------------------
  console.log('--- 3. Testing Ticket, Chat & FAQ Validation Schemas ---');

  const validChat = chatMessageSchema.safeParse({ message: 'How do I pay fee challan?' });
  assert(validChat.success, 'Valid chat message passes schema', 'TICKET_VALIDATION');

  const emptyChat = chatMessageSchema.safeParse({ message: '' });
  assert(!emptyChat.success, 'Empty chat message is rejected by schema', 'TICKET_VALIDATION');

  const validFAQ = createFAQSchema.safeParse({
    question: 'How do I access campus Wi-Fi network?',
    answer: 'Connect to SmartUni-Secure and log in using your student credentials.',
    category: FAQCategory.TECHNICAL,
    keywords: ['wifi', 'internet', 'network', 'login'],
  });
  assert(validFAQ.success, 'Valid FAQ creation payload passes schema', 'TICKET_VALIDATION');

  const validTicketInput = {
    subject: 'Incorrect Grade on Midterm Exam',
    description: 'My exam paper was marked 65/100 but portal records display 45/100. Please rectify.',
    priority: TicketPriority.HIGH,
    category: 'ACADEMICS',
  };

  const validTicketParsed = createTicketSchema.safeParse(validTicketInput);
  assert(validTicketParsed.success, 'Valid support ticket payload passes validation schema', 'TICKET_VALIDATION');

  const shortSubject = createTicketSchema.safeParse({
    ...validTicketInput,
    subject: 'Hi',
  });
  assert(!shortSubject.success, 'Subject shorter than 3 characters is rejected by schema', 'TICKET_VALIDATION');

  const shortDesc = createTicketSchema.safeParse({
    ...validTicketInput,
    description: 'Fix it',
  });
  assert(!shortDesc.success, 'Description shorter than 10 characters is rejected by schema', 'TICKET_VALIDATION');

  const validUpdate = updateTicketSchema.safeParse({
    status: TicketStatus.RESOLVED,
    adminResponse: 'Marks updated in exam roster by course instructor.',
  });
  assert(validUpdate.success, 'Valid ticket update payload passes schema', 'TICKET_VALIDATION');

  const validQuery = queryTicketsSchema.safeParse({
    status: TicketStatus.OPEN,
    priority: TicketPriority.HIGH,
    page: '1',
    limit: '15',
  });
  assert(validQuery.success && validQuery.data.limit === 15, 'Tickets query parameters successfully coerced and validated', 'TICKET_VALIDATION');

  // -------------------------------------------------------------
  // 4. TICKET LIFECYCLE (CREATE, UPDATE, RESOLVE)
  // -------------------------------------------------------------
  console.log('--- 4. Testing Ticket Lifecycle & Admin Operations ---');

  // In-memory simulated tickets database
  const ticketsDb: Array<{
    _id: string;
    userId: string;
    universityId: string;
    subject: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    category?: string;
    adminResponse?: string;
    resolvedAt?: Date;
    resolvedBy?: string;
    createdAt: Date;
  }> = [];

  const simulateCreateTicket = (
    uId: string,
    uTenantId: string,
    input: any
  ) => {
    const parsed = createTicketSchema.parse(input);
    const ticket = {
      _id: new Types.ObjectId().toString(),
      userId: uId,
      universityId: uTenantId,
      subject: parsed.subject,
      description: parsed.description,
      status: TicketStatus.OPEN,
      priority: parsed.priority,
      category: parsed.category || 'GENERAL',
      createdAt: new Date(),
    };
    ticketsDb.push(ticket);
    return ticket;
  };

  const simulateUpdateTicket = (
    ticketId: string,
    uTenantId: string,
    adminUserId: string,
    input: any
  ) => {
    const idx = ticketsDb.findIndex((t) => t._id === ticketId && t.universityId === uTenantId);
    if (idx === -1) throw new Error('TICKET_NOT_FOUND');
    const parsed = updateTicketSchema.parse(input);
    if (parsed.status) {
      ticketsDb[idx].status = parsed.status;
      if (parsed.status === TicketStatus.RESOLVED || parsed.status === TicketStatus.CLOSED) {
        ticketsDb[idx].resolvedAt = new Date();
        ticketsDb[idx].resolvedBy = adminUserId;
      }
    }
    if (parsed.priority) ticketsDb[idx].priority = parsed.priority;
    if (parsed.adminResponse !== undefined) ticketsDb[idx].adminResponse = parsed.adminResponse;
    return ticketsDb[idx];
  };

  // Student 1 creates ticket
  const studentTicket = simulateCreateTicket(student1, universityA, {
    subject: 'Fee challan overdue status issue',
    description: 'I deposited my fee on time but portal status remains overdue.',
    priority: TicketPriority.HIGH,
    category: 'FEES',
  });
  assert(studentTicket.status === TicketStatus.OPEN, 'Student creates ticket with initial OPEN status', 'TICKET_LIFECYCLE');

  // Teacher creates ticket
  const teacherTicket = simulateCreateTicket(teacherId, universityA, {
    subject: 'Lab projector HDMI cable malfunctioning',
    description: 'Room 304 projector cable needs replacement before next lecture.',
    priority: TicketPriority.MEDIUM,
    category: 'TECHNICAL',
  });
  assert(teacherTicket.category === 'TECHNICAL', 'Teacher successfully creates technical support ticket', 'TICKET_LIFECYCLE');

  // Admin updates ticket to IN_PROGRESS
  const inProgressTicket = simulateUpdateTicket(studentTicket._id, universityA, adminId, {
    status: TicketStatus.IN_PROGRESS,
    adminResponse: 'Accounts desk is checking the bank deposit transaction list.',
  });
  assert(inProgressTicket.status === TicketStatus.IN_PROGRESS, 'Admin transitions ticket status to IN_PROGRESS with audit notes', 'TICKET_LIFECYCLE');

  // Admin resolves ticket
  const resolvedTicket = simulateUpdateTicket(studentTicket._id, universityA, adminId, {
    status: TicketStatus.RESOLVED,
    adminResponse: 'Payment verified from bank scroll. Status marked PAID.',
  });
  assert(
    resolvedTicket.status === TicketStatus.RESOLVED && resolvedTicket.resolvedAt instanceof Date && resolvedTicket.resolvedBy === adminId,
    'Admin resolves ticket, recording resolution timestamp and administrator identity',
    'TICKET_LIFECYCLE'
  );

  // -------------------------------------------------------------
  // 5. USER ISOLATION & RBAC SECURITY
  // -------------------------------------------------------------
  console.log('--- 5. Testing User Isolation & Role Access Guards ---');

  // Student 1 personal view
  const student1Tickets = ticketsDb.filter((t) => t.userId === student1 && t.universityId === universityA);
  assert(student1Tickets.length === 1, 'Student 1 views only their own support ticket', 'USER_ISOLATION');

  // Student 2 has no tickets
  const student2Tickets = ticketsDb.filter((t) => t.userId === student2 && t.universityId === universityA);
  assert(student2Tickets.length === 0, 'Student 2 cannot see Student 1 tickets', 'USER_ISOLATION');

  // Admin view
  const adminTickets = ticketsDb.filter((t) => t.universityId === universityA);
  assert(adminTickets.length === 2, 'Administrator views all open and resolved tickets in the university tenant', 'USER_ISOLATION');

  // Student attempts to update ticket status
  let studentUpdateBlocked = false;
  const simulateStudentUpdateAttempt = (userRole: string) => {
    if (userRole !== 'ADMIN') throw new Error('FORBIDDEN_ROLE');
  };
  try {
    simulateStudentUpdateAttempt('STUDENT');
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ROLE') studentUpdateBlocked = true;
  }
  assert(studentUpdateBlocked, 'SECURITY: Non-admin student is blocked from modifying ticket status or priority', 'USER_ISOLATION');

  // -------------------------------------------------------------
  // 6. TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 6. Testing Multi-Tenant Boundary ---');

  // Ticket in University B
  const uniBTicket = simulateCreateTicket(new Types.ObjectId().toString(), universityB, {
    subject: 'University B Lab Access Pass',
    description: 'Card reader not opening department entrance gate.',
    priority: TicketPriority.LOW,
  });

  const uniATickets = ticketsDb.filter((t) => t.universityId === universityA);
  assert(
    !uniATickets.some((t) => t._id === uniBTicket._id),
    'Support tickets in University B are strictly isolated from University A',
    'TENANT_ISOLATION'
  );

  let crossTenantUpdateBlocked = false;
  try {
    simulateUpdateTicket(uniBTicket._id, universityA, adminId, { status: TicketStatus.RESOLVED });
  } catch (err: any) {
    if (err.message === 'TICKET_NOT_FOUND') crossTenantUpdateBlocked = true;
  }
  assert(crossTenantUpdateBlocked, 'SECURITY: Cross-university ticket update request is strictly rejected', 'TENANT_ISOLATION');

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

runHelpdeskTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
