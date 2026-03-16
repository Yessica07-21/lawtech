'use client';

import { useCallback, useState } from 'react';
import { Upload, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useFileUpload } from '@/hooks/useFileUpload';
import { FileKind, FileType } from '@/lib/types';

interface FileUploadZoneProps {
  caseId: string;
  kind: FileKind;
  fileType: FileType;
  description?: string;
  metadata?: Record<string, any>;
  onUploadComplete?: () => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
  acceptedFileTypes?: string;
  className?: string;
}

export function FileUploadZone({
  caseId,
  kind,
  fileType,
  description,
  metadata,
  onUploadComplete,
  onUploadError,
  maxFiles = 10,
  acceptedFileTypes = '*',
  className,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const {
    uploadingFiles,
    isUploading,
    uploadSingleFile,
    uploadMultipleFiles,
    removeFile,
    clearCompleted,
  } = useFileUpload({
    caseId,
    kind,
    fileType,
    description,
    metadata,
    onSuccess: () => {
      toast.success('Archivos subidos exitosamente');
      onUploadComplete?.();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
      onUploadError?.(error.message);
    },
  });

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length === 0) return;

      const filesToUpload = files.slice(0, maxFiles);

      if (filesToUpload.length === 1) {
        await uploadSingleFile(filesToUpload[0]);
      } else {
        await uploadMultipleFiles(filesToUpload);
      }
    },
    [maxFiles, uploadSingleFile, uploadMultipleFiles]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      const filesToUpload = files.slice(0, maxFiles);

      if (filesToUpload.length === 1) {
        await uploadSingleFile(filesToUpload[0]);
      } else {
        await uploadMultipleFiles(filesToUpload);
      }

      // Reset input
      e.target.value = '';
    },
    [maxFiles, uploadSingleFile, uploadMultipleFiles]
  );

  const getFileIcon = (file: File) => {
    const type = file.type;
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎥';
    if (type.startsWith('audio/')) return '🎵';
    if (type === 'application/pdf') return '📄';
    return '📎';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop Zone */}
      <Card
        className={cn(
          'relative border-2 border-dashed transition-all duration-200',
          isDragging
            ? 'border-brand-primary bg-brand-primary/5 scale-[1.02]'
            : 'border-border/50 hover:border-brand-primary/50',
          isUploading && 'pointer-events-none opacity-60'
        )}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="p-12 text-center">
          <div className="mb-4 flex justify-center">
            <div
              className={cn(
                'rounded-full p-6 transition-all duration-200',
                isDragging
                  ? 'bg-gradient-brand text-white scale-110'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <Upload className="h-12 w-12" />
            </div>
          </div>

          <h3 className="text-xl font-semibold mb-2">Arrastra archivos aquí</h3>
          <p className="text-muted-foreground mb-6">
            o haz clic para seleccionar archivos
          </p>

          <input
            type="file"
            id="file-upload"
            className="hidden"
            multiple
            accept={acceptedFileTypes}
            onChange={handleFileSelect}
            disabled={isUploading}
          />

          <Button variant="gradient" size="lg" asChild disabled={isUploading}>
            <label htmlFor="file-upload" className="cursor-pointer">
              Seleccionar Archivos
            </label>
          </Button>

          <p className="text-xs text-muted-foreground mt-4">
            Máximo {maxFiles} archivo{maxFiles !== 1 ? 's' : ''}
          </p>
        </div>
      </Card>

      {/* Uploading Files List */}
      {uploadingFiles.length > 0 && (
        <Card className="glass-card">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-sm">Archivos ({uploadingFiles.length})</h4>
              {uploadingFiles.some((f) => f.status === 'success') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCompleted}
                  className="text-xs"
                >
                  Limpiar completados
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {uploadingFiles.map((uploadingFile) => {
                const { file, progress, status, error } = uploadingFile;

                return (
                  <div
                    key={`${file.name}-${file.size}`}
                    className={cn(
                      'rounded-xl border p-3 transition-all duration-200',
                      status === 'success' && 'border-green-500/50 bg-green-500/5',
                      status === 'error' && 'border-red-500/50 bg-red-500/5',
                      status === 'uploading' && 'border-brand-primary/50 bg-brand-primary/5'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">{getFileIcon(file)}</div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-medium text-sm truncate">{file.name}</p>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {status === 'uploading' && (
                              <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
                            )}
                            {status === 'success' && (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            )}
                            {status === 'error' && (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                            {(status === 'success' || status === 'error') && (
                              <button
                                onClick={() => removeFile(file)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mb-2">
                          {formatFileSize(file.size)}
                        </p>

                        {status === 'uploading' && (
                          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-gradient-brand h-full transition-all duration-300 rounded-full"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}

                        {status === 'success' && (
                          <p className="text-xs text-green-600 dark:text-green-400">
                            Archivo subido exitosamente
                          </p>
                        )}

                        {status === 'error' && (
                          <p className="text-xs text-red-600 dark:text-red-400">
                            {error || 'Error al subir el archivo'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
