import { useState, useCallback } from 'react';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import {
  processApiError,
  formatErrorMessage,
  extractErrorMessage,
} from '@/lib/api/error-handler';
import { ProcessedError, ApiErrorResponse } from '@/lib/api/types/errors';

export interface UseApiErrorReturn {
  error: ProcessedError | null;
  errorMessage: string | null;
  isError: boolean;
  setError: (error: unknown) => void;
  clearError: () => void;
  handleError: (error: unknown, options?: HandleErrorOptions) => ProcessedError;
}

export interface HandleErrorOptions {
  showToast?: boolean;
  customMessage?: string;
  onUnauthorized?: () => void;
  onNotFound?: () => void;
  onValidation?: (details: string[]) => void;
}

/**
 * Hook para manejo centralizado de errores de API
 * Proporciona estado de error y funciones para procesar/mostrar errores
 */
export function useApiError(): UseApiErrorReturn {
  const [error, setErrorState] = useState<ProcessedError | null>(null);

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const handleError = useCallback(
    (error: unknown, options: HandleErrorOptions = {}): ProcessedError => {
      const {
        showToast = true,
        customMessage,
        onUnauthorized,
        onNotFound,
        onValidation,
      } = options;

      let processedError: ProcessedError;

      if (error instanceof AxiosError) {
        processedError = processApiError(error as AxiosError<ApiErrorResponse>);
      } else {
        // Error genérico
        processedError = {
          category: 'server',
          statusCode: 0,
          title: 'Error',
          message: extractErrorMessage(error),
          shouldRetry: false,
        };
      }

      // Sobrescribir mensaje si se proporciona uno personalizado
      if (customMessage) {
        processedError.message = customMessage;
      }

      // Callbacks por categoría
      switch (processedError.category) {
        case 'authentication':
          onUnauthorized?.();
          break;
        case 'not_found':
          onNotFound?.();
          break;
        case 'validation':
          if (processedError.details) {
            onValidation?.(processedError.details);
          }
          break;
      }

      // Mostrar toast si está habilitado y no es un 401 (ya manejado globalmente)
      if (showToast && processedError.statusCode !== 401) {
        const toastOptions: { description: string; duration?: number } = {
          description: formatErrorMessage(processedError),
        };

        if (processedError.category === 'validation') {
          toastOptions.duration = 5000;
        }

        toast.error(processedError.title, toastOptions);
      }

      setErrorState(processedError);
      return processedError;
    },
    []
  );

  const setError = useCallback(
    (error: unknown) => {
      handleError(error, { showToast: false });
    },
    [handleError]
  );

  return {
    error,
    errorMessage: error ? formatErrorMessage(error) : null,
    isError: error !== null,
    setError,
    clearError,
    handleError,
  };
}

/**
 * Hook simplificado para manejar errores en operaciones async
 */
export function useAsyncError<T>() {
  const { error, isError, handleError, clearError } = useApiError();
  const [isLoading, setIsLoading] = useState(false);

  const execute = useCallback(
    async (
      asyncFn: () => Promise<T>,
      options?: HandleErrorOptions
    ): Promise<T | null> => {
      try {
        setIsLoading(true);
        clearError();
        const result = await asyncFn();
        return result;
      } catch (err) {
        handleError(err, options);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [handleError, clearError]
  );

  return {
    error,
    isError,
    isLoading,
    execute,
    clearError,
  };
}
