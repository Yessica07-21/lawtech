import axios, { AxiosError } from 'axios';
import { toast } from 'sonner';
import { processApiError, formatErrorMessage, shouldShowToast } from './error-handler';
import { ApiErrorResponse } from './types/errors';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

/**
 * Cliente de Axios configurado para la API de Lawtech
 * - Incluye interceptores de request para añadir auth token
 * - Incluye interceptores de response para manejo de errores mejorado
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Timeout de 30 segundos
  timeout: 30000,
});

/**
 * Request interceptor: Añade token de autenticación
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor: Manejo centralizado de errores
 */
apiClient.interceptors.response.use(
  // Respuestas exitosas (2xx) - pasar sin modificar
  (response) => response,

  // Errores - procesar y mostrar mensajes apropiados
  (error: AxiosError<ApiErrorResponse>) => {
    // Procesar el error
    const processedError = processApiError(error);

    // Log para debugging (solo en desarrollo)
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        category: processedError.category,
        message: processedError.message,
        details: processedError.details,
      });
    }

    // Manejar casos especiales por status code
    switch (processedError.statusCode) {
      case 400: // Bad Request - Validación
        handleValidationError(processedError);
        break;

      case 401: // Unauthorized - Sesión expirada
        handleUnauthorizedError(processedError);
        break;

      case 403: // Forbidden - Sin permisos
        handleForbiddenError(processedError);
        break;

      case 404: // Not Found
        handleNotFoundError(processedError);
        break;

      case 409: // Conflict - Recurso duplicado
        handleConflictError(processedError);
        break;

      case 429: // Too Many Requests
        handleRateLimitError(processedError);
        break;

      case 500: // Internal Server Error
      case 502: // Bad Gateway
      case 503: // Service Unavailable
      case 504: // Gateway Timeout
        handleServerError(processedError);
        break;

      case 0: // Network Error
        handleNetworkError(processedError);
        break;

      default:
        // Error genérico
        if (shouldShowToast(processedError)) {
          toast.error(processedError.title, {
            description: formatErrorMessage(processedError),
          });
        }
    }

    return Promise.reject(error);
  }
);

/**
 * Maneja errores de validación (400, 422)
 */
function handleValidationError(error: ReturnType<typeof processApiError>) {
  if (error.details && error.details.length > 0) {
    // Mostrar lista de errores de validación
    toast.error('Errores de validación', {
      description: error.details.map((detail) => `• ${detail}`).join('\n'),
      duration: 5000,
    });
  } else {
    toast.error(error.title, {
      description: error.message,
      duration: 4000,
    });
  }
}

/**
 * Maneja errores de autenticación (401)
 */
function handleUnauthorizedError(error: ReturnType<typeof processApiError>) {
  // Limpiar datos de autenticación
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');

  // Mostrar mensaje
  toast.error('Sesión expirada', {
    description: 'Tu sesión ha expirado. Redirigiendo al login...',
    duration: 3000,
  });

  // Redirigir al login después de 1.5 segundos
  setTimeout(() => {
    window.location.href = '/auth/login';
  }, 1500);
}

/**
 * Maneja errores de autorización (403)
 */
function handleForbiddenError(error: ReturnType<typeof processApiError>) {
  toast.error('Acceso denegado', {
    description: error.message,
    duration: 4000,
    action: {
      label: 'Entendido',
      onClick: () => {},
    },
  });
}

/**
 * Maneja errores de recurso no encontrado (404)
 */
function handleNotFoundError(error: ReturnType<typeof processApiError>) {
  // Los 404 generalmente se manejan en el componente
  // Solo mostrar toast si viene con mensaje específico del backend
  if (error.message !== DEFAULT_ERROR_MESSAGES.not_found.message) {
    toast.error('No encontrado', {
      description: error.message,
      duration: 3000,
    });
  }
}

/**
 * Maneja errores de conflicto (409)
 */
function handleConflictError(error: ReturnType<typeof processApiError>) {
  toast.error('Conflicto', {
    description: error.message,
    duration: 4000,
    action: {
      label: 'Cerrar',
      onClick: () => {},
    },
  });
}

/**
 * Maneja errores de rate limiting (429)
 */
function handleRateLimitError(error: ReturnType<typeof processApiError>) {
  toast.error('Demasiadas peticiones', {
    description: 'Has excedido el límite de peticiones. Por favor espera un momento.',
    duration: 5000,
  });
}

/**
 * Maneja errores del servidor (5xx)
 */
function handleServerError(error: ReturnType<typeof processApiError>) {
  toast.error('Error del servidor', {
    description: 'Ocurrió un error en el servidor. Por favor intenta nuevamente.',
    duration: 4000,
    action: {
      label: 'Reintentar',
      onClick: () => {
        // El usuario puede hacer click para reintentar manualmente
        window.location.reload();
      },
    },
  });
}

/**
 * Maneja errores de red (sin respuesta del servidor)
 */
function handleNetworkError(error: ReturnType<typeof processApiError>) {
  toast.error('Error de conexión', {
    description: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
    duration: 6000,
    action: {
      label: 'Reintentar',
      onClick: () => {
        window.location.reload();
      },
    },
  });
}

// Referencia a DEFAULT_ERROR_MESSAGES para evitar error de referencia
import { DEFAULT_ERROR_MESSAGES } from './types/errors';
