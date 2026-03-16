import { apiClient } from './client';
import { Case, CreateCaseDto, UpdateCaseDto, CaseFilterParams, PaginatedResponse, CaseContext } from '../types';

export const casesApi = {
  getAll: async (params?: CaseFilterParams): Promise<PaginatedResponse<Case>> => {
    const response = await apiClient.get<PaginatedResponse<Case>>('/cases', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Case> => {
    const response = await apiClient.get<Case>(`/cases/${id}`);
    return response.data;
  },

  create: async (data: CreateCaseDto): Promise<Case> => {
    const response = await apiClient.post<Case>('/cases', data);
    return response.data;
  },

  update: async (id: string, data: UpdateCaseDto): Promise<Case> => {
    const response = await apiClient.patch<Case>(`/cases/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/cases/${id}`);
  },

  /**
   * Get case context for multiagent AI system
   * Returns all input files organized for AI processing
   */
  getContext: async (id: string): Promise<CaseContext> => {
    const response = await apiClient.get<CaseContext>(`/cases/${id}/context`);
    return response.data;
  },

  /**
   * Request document draft via n8n webhook
   */
  requestDocumentDraft: async (id: string, documentType: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post<{ success: boolean; message: string }>(`/cases/${id}/request-draft`, {
      documentType,
    });
    return response.data;
  },
};
