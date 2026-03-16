import { useState, useCallback } from 'react';
import { caseFilesApi } from '@/lib/api/case-files';
import {
  UploadFileDto,
  UploadFileResponse,
  UploadMultipleFilesResponse,
  FileKind,
  FileType,
} from '@/lib/types';

export interface UploadingFile {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  response?: UploadFileResponse;
}

export interface UseFileUploadOptions {
  caseId: string;
  kind: FileKind;
  fileType: FileType;
  description?: string;
  metadata?: Record<string, any>;
  onSuccess?: (response: UploadFileResponse | UploadMultipleFilesResponse) => void;
  onError?: (error: Error) => void;
}

export const useFileUpload = (options: UseFileUploadOptions) => {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const uploadSingleFile = useCallback(
    async (file: File) => {
      const uploadDto: UploadFileDto = {
        caseId: options.caseId,
        kind: options.kind,
        fileType: options.fileType,
        description: options.description,
        metadata: options.metadata,
      };

      // Add file to uploading list
      const uploadingFile: UploadingFile = {
        file,
        progress: 0,
        status: 'uploading',
      };

      setUploadingFiles((prev) => [...prev, uploadingFile]);
      setIsUploading(true);

      try {
        const response = await caseFilesApi.uploadFile(
          file,
          uploadDto,
          (progress, _file) => {
            setUploadingFiles((prev) =>
              prev.map((f) =>
                f.file === file ? { ...f, progress } : f
              )
            );
          }
        );

        // Update file status to success
        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.file === file
              ? { ...f, status: 'success', progress: 100, response }
              : f
          )
        );

        options.onSuccess?.(response);
        return response;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Upload failed';

        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.file === file
              ? { ...f, status: 'error', error: errorMessage }
              : f
          )
        );

        options.onError?.(error as Error);
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [options]
  );

  const uploadMultipleFiles = useCallback(
    async (files: File[]) => {
      const uploadDto: UploadFileDto = {
        caseId: options.caseId,
        kind: options.kind,
        fileType: options.fileType,
        description: options.description,
        metadata: options.metadata,
      };

      // Add all files to uploading list
      const uploadingFilesArray: UploadingFile[] = files.map((file) => ({
        file,
        progress: 0,
        status: 'uploading' as const,
      }));

      setUploadingFiles((prev) => [...prev, ...uploadingFilesArray]);
      setIsUploading(true);

      try {
        const response = await caseFilesApi.uploadMultipleFiles(
          files,
          uploadDto,
          (progress) => {
            // Update all files with the same progress
            setUploadingFiles((prev) =>
              prev.map((f) =>
                files.includes(f.file) ? { ...f, progress } : f
              )
            );
          }
        );

        // Update files status based on response
        setUploadingFiles((prev) =>
          prev.map((f) => {
            if (files.includes(f.file)) {
              // Check if this file was successful
              const wasSuccessful = response.results.some(
                (r) => r.data.originalName === f.file.name
              );
              const error = response.errors.find(
                (e) => e.filename === f.file.name
              );

              return {
                ...f,
                status: wasSuccessful ? 'success' : 'error',
                progress: 100,
                error: error?.error,
              };
            }
            return f;
          })
        );

        options.onSuccess?.(response);
        return response;
      } catch (error) {
        // Mark all files as error
        setUploadingFiles((prev) =>
          prev.map((f) =>
            files.includes(f.file)
              ? {
                  ...f,
                  status: 'error',
                  error: error instanceof Error ? error.message : 'Upload failed',
                }
              : f
          )
        );

        options.onError?.(error as Error);
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [options]
  );

  const clearCompleted = useCallback(() => {
    setUploadingFiles((prev) =>
      prev.filter((f) => f.status !== 'success' && f.status !== 'error')
    );
  }, []);

  const clearAll = useCallback(() => {
    setUploadingFiles([]);
  }, []);

  const removeFile = useCallback((file: File) => {
    setUploadingFiles((prev) => prev.filter((f) => f.file !== file));
  }, []);

  return {
    uploadingFiles,
    isUploading,
    uploadSingleFile,
    uploadMultipleFiles,
    clearCompleted,
    clearAll,
    removeFile,
  };
};
