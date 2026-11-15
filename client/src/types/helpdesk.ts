export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type FAQCategory = 'ADMISSIONS' | 'FEES' | 'ACADEMICS' | 'TECHNICAL' | 'GENERAL';

export interface ISupportTicket {
  _id: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    identifier?: string;
  } | string;
  universityId: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: string;
  adminResponse?: string;
  resolvedAt?: string;
  resolvedBy?: {
    _id: string;
    firstName: string;
    lastName: string;
  } | string;
  createdAt: string;
  updatedAt: string;
}

export interface IFAQ {
  _id: string;
  universityId: string;
  question: string;
  answer: string;
  category: FAQCategory;
  keywords: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatResponse {
  answer: string;
  matched: boolean;
  question?: string;
  category?: string;
  confidence?: number;
  suggestOpenTicket: boolean;
  relatedQuestions?: string[];
}

export interface CreateTicketPayload {
  subject: string;
  description: string;
  priority?: TicketPriority;
  category?: string;
}

export interface UpdateTicketPayload {
  status?: TicketStatus;
  priority?: TicketPriority;
  adminResponse?: string;
}

export interface QueryTicketsParams {
  status?: TicketStatus;
  priority?: TicketPriority;
  search?: string;
  page?: number;
  limit?: number;
}
