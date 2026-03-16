import { apiClient } from './client';
import { DocumentVersion, CreateDocumentVersionDto, UpdateDocumentVersionDto } from '../types';

export const documentVersionsApi = {
  getAll: async (documentId?: string): Promise<DocumentVersion[]> => {
    const params = documentId ? { documentId } : {};
    const response = await apiClient.get<DocumentVersion[]>('/document-versions', { params });
    return response.data;
  },

  getById: async (id: string): Promise<DocumentVersion> => {
    const response = await apiClient.get<DocumentVersion>(`/document-versions/${id}`);
    return response.data;
  },

  create: async (data: CreateDocumentVersionDto): Promise<DocumentVersion> => {
    const response = await apiClient.post<DocumentVersion>('/document-versions', data);
    return response.data;
  },

  update: async (id: string, data: UpdateDocumentVersionDto): Promise<DocumentVersion> => {
    const response = await apiClient.patch<DocumentVersion>(`/document-versions/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/document-versions/${id}`);
  },
};
