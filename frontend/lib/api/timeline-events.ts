import { apiClient } from './client';
import { TimelineEvent, CreateTimelineEventDto, UpdateTimelineEventDto } from '../types';

export const timelineEventsApi = {
  getAll: async (caseId?: string, type?: string): Promise<TimelineEvent[]> => {
    const params: any = {};
    if (caseId) params.caseId = caseId;
    if (type) params.type = type;
    const response = await apiClient.get<TimelineEvent[]>('/timeline-events', { params });
    return response.data;
  },

  getById: async (id: string): Promise<TimelineEvent> => {
    const response = await apiClient.get<TimelineEvent>(`/timeline-events/${id}`);
    return response.data;
  },

  create: async (data: CreateTimelineEventDto): Promise<TimelineEvent> => {
    const response = await apiClient.post<TimelineEvent>('/timeline-events', data);
    return response.data;
  },

  update: async (id: string, data: UpdateTimelineEventDto): Promise<TimelineEvent> => {
    const response = await apiClient.patch<TimelineEvent>(`/timeline-events/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/timeline-events/${id}`);
  },
};
