import { apiClient } from './client';
import { Fact, CreateFactDto, UpdateFactDto } from '../types';

export const factsApi = {
  getAll: async (caseId?: string): Promise<Fact[]> => {
    const params = caseId ? { caseId } : {};
    const response = await apiClient.get<Fact[]>('/facts', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Fact> => {
    const response = await apiClient.get<Fact>(`/facts/${id}`);
    return response.data;
  },

  create: async (data: CreateFactDto): Promise<Fact> => {
    const response = await apiClient.post<Fact>('/facts', data);
    return response.data;
  },

  update: async (id: string, data: UpdateFactDto): Promise<Fact> => {
    const response = await apiClient.patch<Fact>(`/facts/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/facts/${id}`);
  },
};
