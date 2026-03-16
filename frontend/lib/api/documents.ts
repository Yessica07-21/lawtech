import { apiClient } from './client';
import { Document, CreateDocumentDto, UpdateDocumentDto, DocumentProgress } from '../types';

export const documentsApi = {
  getAll: async (): Promise<Document[]> => {
    const response = await apiClient.get<Document[]>('/documents');
    return response.data;
  },

  getByCase: async (caseId: string): Promise<Document[]> => {
    const response = await apiClient.get<Document[]>(`/documents/case/${caseId}`);
    return response.data;
  },

  getById: async (id: string): Promise<Document> => {
    const response = await apiClient.get<Document>(`/documents/${id}`);
    return response.data;
  },

  getProgress: async (id: string): Promise<DocumentProgress> => {
    const response = await apiClient.get<DocumentProgress>(`/documents/${id}/progress`);
    return response.data;
  },

  create: async (data: CreateDocumentDto): Promise<Document> => {
    const response = await apiClient.post<Document>('/documents', data);
    return response.data;
  },

  update: async (id: string, data: UpdateDocumentDto): Promise<Document> => {
    const response = await apiClient.patch<Document>(`/documents/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },
};
