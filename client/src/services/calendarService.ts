import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  ICalendarEvent,
  CreateCalendarEventPayload,
  UpdateCalendarEventPayload,
  MonthEventsResponse,
} from '../types/calendar.js';

export const calendarService = {
  /**
   * Fetch unified calendar items for a specific month (1-12)
   */
  async getEventsForMonth(year: number, month: number): Promise<MonthEventsResponse> {
    const response = await apiClient.get<ApiResponse<MonthEventsResponse>>(
      `/calendar/events/month/${year}/${month}`
    );
    return response.data.data!;
  },

  /**
   * Fetch personal calendar events with optional query parameters
   */
  async getEvents(params?: {
    eventType?: string;
    isCompleted?: boolean;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<ICalendarEvent[]> {
    const response = await apiClient.get<ApiResponse<{ events: ICalendarEvent[] }>>('/calendar', {
      params,
    });
    return response.data.data!.events;
  },

  /**
   * Get single event by ID
   */
  async getEventById(id: string): Promise<ICalendarEvent> {
    const response = await apiClient.get<ApiResponse<{ event: ICalendarEvent }>>(`/calendar/${id}`);
    return response.data.data!.event;
  },

  /**
   * Create a new personal to-do or calendar event
   */
  async createEvent(payload: CreateCalendarEventPayload): Promise<ICalendarEvent> {
    const response = await apiClient.post<ApiResponse<{ event: ICalendarEvent }>>('/calendar', payload);
    return response.data.data!.event;
  },

  /**
   * Update calendar event details
   */
  async updateEvent(id: string, payload: UpdateCalendarEventPayload): Promise<ICalendarEvent> {
    const response = await apiClient.patch<ApiResponse<{ event: ICalendarEvent }>>(
      `/calendar/${id}`,
      payload
    );
    return response.data.data!.event;
  },

  /**
   * Toggle completion status
   */
  async toggleCompletion(id: string): Promise<ICalendarEvent> {
    const response = await apiClient.patch<ApiResponse<{ event: ICalendarEvent }>>(
      `/calendar/${id}/toggle`
    );
    return response.data.data!.event;
  },

  /**
   * Delete calendar event
   */
  async deleteEvent(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/calendar/${id}`);
  },
};
