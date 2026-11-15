import { Types } from 'mongoose';
import { FAQ, IFAQ, FAQCategory } from '../../models/FAQ.js';
import { SupportTicket, ISupportTicket, TicketStatus, TicketPriority } from '../../models/SupportTicket.js';
import {
  CreateTicketInput,
  UpdateTicketInput,
  QueryTicketsInput,
  CreateFAQInput,
} from './helpdesk.validator.js';

export interface ChatResponse {
  answer: string;
  matched: boolean;
  question?: string;
  category?: string;
  confidence?: number;
  suggestOpenTicket: boolean;
  relatedQuestions?: string[];
}

const DEFAULT_STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
  'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself',
  'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most',
  'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'please', 'same', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with', 'would', 'you', 'your',
  'yours', 'yourself', 'yourselves', 'tell', 'help', 'want', 'know',
]);

const DEFAULT_KNOWLEDGE_BASE = [
  {
    question: 'How do I generate and pay my semester fee challan?',
    answer:
      'You can view and print your bank fee voucher by navigating to the "Fee Ledger & Challans" section in the student sidebar. Print the 3-copy bank voucher and deposit the amount at any designated Habib Metropolitan Bank branch or upload payment transaction details.',
    category: FAQCategory.FEES,
    keywords: ['fee', 'challan', 'voucher', 'pay', 'payment', 'tuition', 'bank', 'due', 'ledger'],
  },
  {
    question: 'How do I submit an FYP proposal and choose a supervisor?',
    answer:
      'Go to "Submit FYP Proposal" in the sidebar. You can browse active faculty research domains, review capacity quotas, and select your preferred supervisor. Our AI engine computes a topic compatibility score to optimize your supervisor match.',
    category: FAQCategory.ACADEMICS,
    keywords: ['fyp', 'proposal', 'supervisor', 'thesis', 'project', 'research', 'advisor', 'submission'],
  },
  {
    question: 'How can I enroll in courses for the current semester?',
    answer:
      'Under "My Courses & LMS", browse available course offerings for your degree program. Click "Enroll" to register. Note that courses must be offered within the active academic semester term.',
    category: FAQCategory.ACADEMICS,
    keywords: ['course', 'enroll', 'enrollment', 'registration', 'classes', 'credits', 'lms'],
  },
  {
    question: 'Where can I view my official academic transcript and CGPA?',
    answer:
      'Navigate to "My Transcript & CGPA" in the student menu. You will find your term-by-term SGPA, cumulative CGPA (out of 4.00), credit hours attempted versus earned, and an official printable transcript layout.',
    category: FAQCategory.ACADEMICS,
    keywords: ['transcript', 'cgpa', 'gpa', 'grades', 'marks', 'exam', 'results', 'academic standing'],
  },
  {
    question: 'How do I schedule or attend supervisor meetings?',
    answer:
      'In your "Project Workspace", navigate to the Meetings section. Your assigned supervisor can schedule meetings with virtual video links and record official meeting minutes and action items.',
    category: FAQCategory.ACADEMICS,
    keywords: ['meeting', 'schedule', 'zoom', 'google meet', 'minutes', 'agenda', 'supervision'],
  },
  {
    question: 'How do I access study materials, lecture slides, and notes?',
    answer:
      'Open "My Courses & LMS", select an active enrolled course, and explore the study repository. Course documents, lecture slides, video links, and reference articles uploaded by your instructor are accessible there.',
    category: FAQCategory.ACADEMICS,
    keywords: ['study', 'materials', 'slides', 'lectures', 'notes', 'pdf', 'resources', 'downloads'],
  },
  {
    question: 'How do I update my personal calendar and task deadlines?',
    answer:
      'Open the "To-Do Calendar" from your sidebar. You can use the Quick Add form on any day to schedule personal tasks. In addition, course exams and project milestones are automatically synchronized into your month grid.',
    category: FAQCategory.TECHNICAL,
    keywords: ['calendar', 'todo', 'deadline', 'task', 'schedule', 'reminder', 'events'],
  },
  {
    question: 'What are the university admission requirements and criteria?',
    answer:
      'Undergraduate admissions require a minimum 60% score in Higher Secondary School (HSSC/Intermediate) or equivalent A-Levels, along with a passing score in the institutional entrance test. Post-graduate programs require a recognized 4-year BS degree with minimum 2.50 CGPA.',
    category: FAQCategory.ADMISSIONS,
    keywords: ['admission', 'apply', 'entry test', 'eligibility', 'criteria', 'intermediate', 'merit'],
  },
  {
    question: 'How do I reset my account password or resolve login issues?',
    answer:
      'If you have lost access to your account or encounter login difficulties, please submit a high-priority support ticket using the Help Desk form on the right pane or contact the IT registrar desk.',
    category: FAQCategory.TECHNICAL,
    keywords: ['password', 'reset', 'login', 'account', 'auth', 'email', 'lock', 'access'],
  },
];

export class HelpDeskService {
  /**
   * Tokenize input text, remove stopwords, and return normalized keywords
   */
  public static extractKeywords(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 1 && !DEFAULT_STOPWORDS.has(w));
  }

  /**
   * Seed default institutional knowledge base if university has 0 FAQs
   */
  public static async ensureSeedFAQs(universityId: string): Promise<void> {
    const count = await FAQ.countDocuments({
      universityId: new Types.ObjectId(universityId),
    });

    if (count === 0) {
      const seedDocs = DEFAULT_KNOWLEDGE_BASE.map((item) => ({
        ...item,
        universityId: new Types.ObjectId(universityId),
        isActive: true,
      }));
      await FAQ.insertMany(seedDocs);
    }
  }

  /**
   * AI Chatbot NLP Matching Engine
   */
  public static async processChatMessage(
    universityId: string,
    userMessage: string
  ): Promise<ChatResponse> {
    // Ensure university has baseline FAQs
    await this.ensureSeedFAQs(universityId);

    const inputKeywords = this.extractKeywords(userMessage);

    if (inputKeywords.length === 0) {
      return {
        answer:
          'Hello! I am your SmartUni AI Assistant. You can ask me about fee challans, course enrollments, FYP proposals, transcripts, exams, or open a support ticket with university staff.',
        matched: true,
        suggestOpenTicket: false,
      };
    }

    // Query active FAQs for tenant
    const faqs = await FAQ.find({
      universityId: new Types.ObjectId(universityId),
      isActive: true,
    }).lean();

    let bestFaq: IFAQ | null = null;
    let highestScore = 0;

    const lowerMessage = userMessage.toLowerCase();

    for (const faq of faqs) {
      let score = 0;
      const faqKeywordsSet = new Set(faq.keywords.map((k) => k.toLowerCase()));
      const lowerQuestion = faq.question.toLowerCase();
      const lowerAnswer = faq.answer.toLowerCase();

      // 1. Keyword match against tag list (2 points per matched keyword)
      for (const kw of inputKeywords) {
        if (faqKeywordsSet.has(kw)) {
          score += 2.0;
        } else if (lowerQuestion.includes(kw)) {
          score += 1.5;
        } else if (lowerAnswer.includes(kw)) {
          score += 0.5;
        }
      }

      // 2. Exact phrase boost
      if (lowerQuestion.includes(lowerMessage) || lowerMessage.includes(lowerQuestion)) {
        score += 5.0;
      }

      // 3. Category match boost
      if (lowerMessage.includes(faq.category.toLowerCase())) {
        score += 1.5;
      }

      if (score > highestScore) {
        highestScore = score;
        bestFaq = faq as any;
      }
    }

    // Matching threshold
    const THRESHOLD = 1.8;

    if (bestFaq && highestScore >= THRESHOLD) {
      // Find related question titles
      const related = faqs
        .filter((f) => f._id.toString() !== bestFaq!._id.toString() && f.category === bestFaq!.category)
        .slice(0, 2)
        .map((f) => f.question);

      return {
        answer: bestFaq.answer,
        matched: true,
        question: bestFaq.question,
        category: bestFaq.category,
        confidence: Math.min(Math.round((highestScore / (inputKeywords.length * 2)) * 100), 98),
        suggestOpenTicket: false,
        relatedQuestions: related.length > 0 ? related : undefined,
      };
    }

    // Fallback response advising ticket creation
    return {
      answer:
        "I could not find a definitive answer for your question in our academic knowledge base. If this requires staff review, please open a Support Ticket using the form on the right and our university administrative team will respond.",
      matched: false,
      suggestOpenTicket: true,
      relatedQuestions: [
        'How do I generate and pay my semester fee challan?',
        'How do I submit an FYP proposal and choose a supervisor?',
        'How can I enroll in courses for the current semester?',
      ],
    };
  }

  // --- Support Tickets Management ---

  /**
   * Create a new support ticket
   */
  public static async createTicket(
    universityId: string,
    userId: string,
    input: CreateTicketInput
  ): Promise<ISupportTicket> {
    const ticket = await SupportTicket.create({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      subject: input.subject,
      description: input.description,
      priority: input.priority || TicketPriority.MEDIUM,
      category: input.category || 'GENERAL',
      status: TicketStatus.OPEN,
    });

    await ticket.populate('userId', 'firstName lastName email role identifier');
    return ticket;
  }

  /**
   * Get tickets created by the logged-in user
   */
  public static async getMyTickets(
    universityId: string,
    userId: string
  ): Promise<ISupportTicket[]> {
    return SupportTicket.find({
      userId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('userId', 'firstName lastName email role identifier')
      .sort({ createdAt: -1 });
  }

  /**
   * List all tickets in the university (Admin console)
   */
  public static async getAllTickets(
    universityId: string,
    query: QueryTicketsInput
  ): Promise<{
    tickets: ISupportTicket[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.priority) {
      filter.priority = query.priority;
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ subject: searchRegex }, { description: searchRegex }];
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [tickets, total] = await Promise.all([
      SupportTicket.find(filter)
        .populate('userId', 'firstName lastName email role identifier')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      SupportTicket.countDocuments(filter),
    ]);

    return {
      tickets,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get ticket details by ID with authorization checks
   */
  public static async getTicketById(
    universityId: string,
    userId: string,
    userRole: string,
    ticketId: string
  ): Promise<ISupportTicket> {
    const filter: any = {
      _id: new Types.ObjectId(ticketId),
      universityId: new Types.ObjectId(universityId),
    };

    if (userRole !== 'ADMIN') {
      filter.userId = new Types.ObjectId(userId);
    }

    const ticket = await SupportTicket.findOne(filter).populate(
      'userId',
      'firstName lastName email role identifier'
    );

    if (!ticket) {
      const error: any = new Error('Support ticket not found or access denied');
      error.statusCode = 404;
      error.code = 'TICKET_NOT_FOUND';
      throw error;
    }

    return ticket;
  }

  /**
   * Update support ticket status and administrative response
   */
  public static async updateTicket(
    universityId: string,
    adminId: string,
    ticketId: string,
    input: UpdateTicketInput
  ): Promise<ISupportTicket> {
    const ticket = await SupportTicket.findOne({
      _id: new Types.ObjectId(ticketId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!ticket) {
      const error: any = new Error('Support ticket not found or access denied');
      error.statusCode = 404;
      error.code = 'TICKET_NOT_FOUND';
      throw error;
    }

    if (input.status) {
      ticket.status = input.status;
      if (input.status === TicketStatus.RESOLVED || input.status === TicketStatus.CLOSED) {
        ticket.resolvedAt = new Date();
        ticket.resolvedBy = new Types.ObjectId(adminId);
      }
    }

    if (input.priority) {
      ticket.priority = input.priority;
    }

    if (input.adminResponse !== undefined) {
      ticket.adminResponse = input.adminResponse;
    }

    await ticket.save();
    await ticket.populate('userId', 'firstName lastName email role identifier');
    return ticket;
  }

  // --- FAQs Management ---

  public static async listFAQs(
    universityId: string,
    category?: string
  ): Promise<IFAQ[]> {
    await this.ensureSeedFAQs(universityId);

    const filter: any = {
      universityId: new Types.ObjectId(universityId),
      isActive: true,
    };

    if (category) {
      filter.category = category;
    }

    return FAQ.find(filter).sort({ category: 1, createdAt: 1 });
  }

  public static async createFAQ(
    universityId: string,
    input: CreateFAQInput
  ): Promise<IFAQ> {
    const faq = await FAQ.create({
      universityId: new Types.ObjectId(universityId),
      question: input.question,
      answer: input.answer,
      category: input.category,
      keywords: input.keywords,
      isActive: true,
    });
    return faq;
  }
}
