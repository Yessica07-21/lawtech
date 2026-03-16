import { apiClient } from './client';
import { Note, CreateNoteDto, UpdateNoteDto } from '../types';

export const notesApi = {
  getAll: async (caseId?: string, userId?: string): Promise<Note[]> => {
    const params: any = {};
    if (caseId) params.caseId = caseId;
    if (userId) params.userId = userId;
    const response = await apiClient.get<Note[]>('/notes', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Note> => {
    const response = await apiClient.get<Note>(`/notes/${id}`);
    return response.data;
  },

  create: async (data: CreateNoteDto): Promise<Note> => {
    const response = await apiClient.post<Note>('/notes', data);
    return response.data;
  },

  update: async (id: string, data: UpdateNoteDto): Promise<Note> => {
    const response = await apiClient.patch<Note>(`/notes/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/notes/${id}`);
  },
};
