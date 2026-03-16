import { apiClient } from './client';
import {
  CaseFile,
  CreateCaseFileDto,
  UpdateCaseFileDto,
  UploadFileDto,
  UploadFileResponse,
  UploadMultipleFilesResponse,
  UploadProgressCallback
} from '../types';

export const caseFilesApi = {
  getAll: async (caseId?: string): Promise<CaseFile[]> => {
    const params = caseId ? { caseId } : {};
    const response = await apiClient.get<CaseFile[]>('/case-files', { params });
    return response.data;
  },

  getById: async (id: string): Promise<CaseFile> => {
    const response = await apiClient.get<CaseFile>(`/case-files/${id}`);
    return response.data;
  },

  create: async (data: CreateCaseFileDto): Promise<CaseFile> => {
    const response = await apiClient.post<CaseFile>('/case-files', data);
    return response.data;
  },

  update: async (id: string, data: UpdateCaseFileDto): Promise<CaseFile> => {
    const response = await apiClient.patch<CaseFile>(`/case-files/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/case-files/${id}`);
  },

  /**
   * Upload a single file to S3 and create CaseFile record
   */
  uploadFile: async (
    file: File,
    uploadDto: UploadFileDto,
    onProgress?: UploadProgressCallback
  ): Promise<UploadFileResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('caseId', uploadDto.caseId);
    formData.append('kind', uploadDto.kind);
    formData.append('fileType', uploadDto.fileType);

    if (uploadDto.description) {
      formData.append('description', uploadDto.description);
    }
    if (uploadDto.metadata) {
      formData.append('metadata', JSON.stringify(uploadDto.metadata));
    }
    if (uploadDto.version) {
      formData.append('version', uploadDto.version);
    }
    if (uploadDto.relatedFileId) {
      formData.append('relatedFileId', uploadDto.relatedFileId);
    }

    const response = await apiClient.post<UploadFileResponse>(
      '/case-files/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted, file);
          }
        },
      }
    );
    return response.data;
  },

  /**
   * Upload multiple files to S3
   */
  uploadMultipleFiles: async (
    files: File[],
    uploadDto: UploadFileDto,
    onProgress?: UploadProgressCallback
  ): Promise<UploadMultipleFilesResponse> => {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('files', file);
    });

    formData.append('caseId', uploadDto.caseId);
    formData.append('kind', uploadDto.kind);
    formData.append('fileType', uploadDto.fileType);

    if (uploadDto.description) {
      formData.append('description', uploadDto.description);
    }
    if (uploadDto.metadata) {
      formData.append('metadata', JSON.stringify(uploadDto.metadata));
    }

    const response = await apiClient.post<UploadMultipleFilesResponse>(
      '/case-files/upload/multiple',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            // For multiple files, we can't track individual progress
            // so we pass the first file as reference
            onProgress(percentCompleted, files[0]);
          }
        },
      }
    );
    return response.data;
  },
};
