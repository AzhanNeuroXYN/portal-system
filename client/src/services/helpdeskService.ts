import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  ISupportTicket,
  IFAQ,
  ChatResponse,
  CreateTicketPayload,
  UpdateTicketPayload,
  QueryTicketsParams,
} from '../types/helpdesk.js';

export const helpdeskService = {
  /**
   * Send question to AI Chatbot
   */
  async sendChatMessage(message: string): Promise<ChatResponse> {
    const response = await apiClient.post<ApiResponse<ChatResponse>>('/helpdesk/chat', {
      message,
    });
    return response.data.data!;
  },

  /**
   * Create a new support ticket
   */
  async createTicket(payload: CreateTicketPayload): Promise<ISupportTicket> {
    const response = await apiClient.post<ApiResponse<{ ticket: ISupportTicket }>>(
      '/helpdesk/tickets',
      payload
    );
    return response.data.data!.ticket;
  },

  /**
   * Get personal tickets for current user
   */
  async getMyTickets(): Promise<ISupportTicket[]> {
    const response = await apiClient.get<ApiResponse<{ tickets: ISupportTicket[] }>>(
      '/helpdesk/tickets/my'
    );
    return response.data.data!.tickets;
  },

  /**
   * Admin: List all tickets in the university
   */
  async getAllTickets(params?: QueryTicketsParams): Promise<{
    tickets: ISupportTicket[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        tickets: ISupportTicket[];
        total: number;
        page: number;
        totalPages: number;
      }>
    >('/helpdesk/tickets', { params });
    return response.data.data!;
  },

  /**
   * Get ticket details by ID
   */
  async getTicketById(id: string): Promise<ISupportTicket> {
    const response = await apiClient.get<ApiResponse<{ ticket: ISupportTicket }>>(
      `/helpdesk/tickets/${id}`
    );
    return response.data.data!.ticket;
  },

  /**
   * Admin: Update ticket status and resolution notes
   */
  async updateTicket(id: string, payload: UpdateTicketPayload): Promise<ISupportTicket> {
    const response = await apiClient.patch<ApiResponse<{ ticket: ISupportTicket }>>(
      `/helpdesk/tickets/${id}`,
      payload
    );
    return response.data.data!.ticket;
  },

  /**
   * List institutional FAQs
   */
  async listFAQs(category?: string): Promise<IFAQ[]> {
    const response = await apiClient.get<ApiResponse<{ faqs: IFAQ[] }>>('/helpdesk/faqs', {
      params: { category },
    });
    return response.data.data!.faqs;
  },
};
