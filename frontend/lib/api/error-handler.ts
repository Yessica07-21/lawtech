import { AxiosError } from 'axios';
import {
  ApiErrorResponse,
  ProcessedError,
  ErrorCategory,
  ERROR_CATEGORY_MAP,
  DEFAULT_ERROR_MESSAGES,
} from './types/errors';

/**
 * Procesa un error de Axios y lo convierte en un formato estructurado
 * @param error - Error de Axios
 * @returns Error procesado con información estructurada
 */
export function processApiError(error: AxiosError<ApiErrorResponse>): ProcessedError {
  // Si no hay respuesta del servidor (error de red)
  if (!error.response) {
    return {
      category: 'network',
      statusCode: 0,
      title: DEFAULT_ERROR_MESSAGES.network.title,
      message: DEFAULT_ERROR_MESSAGES.network.message,
      shouldRetry: true,
    };
  }

  const { status, data } = error.response;

  // Determinar categoría del error
  const category: ErrorCategory = ERROR_CATEGORY_MAP[status] || 'server';

  // Obtener mensajes por defecto
  const defaultMessages = DEFAULT_ERROR_MESSAGES[category];

  // Procesar mensaje del backend
  let message = defaultMessages.message;
  let details: string[] | undefined;

  if (data?.message) {
    if (Array.isArray(data.message)) {
      // Mensajes de validación (class-validator)
      message = 'Los siguientes campos tienen errores:';
      details = data.message;
    } else {
      // Mensaje único del backend
      message = data.message;
    }
  }

  return {
    category,
    statusCode: status,
    title: defaultMessages.title,
    message,
    details,
    shouldLogout: status === 401,
    shouldRetry: status >= 500,
  };
}

/**
 * Formatea los detalles de un error para mostrar en el UI
 * @param error - Error procesado
 * @returns String formateado para mostrar
 */
export function formatErrorMessage(error: ProcessedError): string {
  let formatted = error.message;

  if (error.details && error.details.length > 0) {
    formatted += '\n\n' + error.details.map((detail) => `• ${detail}`).join('\n');
  }

  return formatted;
}

/**
 * Determina si un error debe mostrar un toast de error
 * @param error - Error procesado
 * @returns true si debe mostrar toast
 */
export function shouldShowToast(error: ProcessedError): boolean {
  // No mostrar toast para 401 (auto-logout) ni 404 (manejado en componente)
  return error.statusCode !== 401 && error.statusCode !== 404;
}

/**
 * Extrae el mensaje de error de diferentes formatos
 * @param error - Cualquier tipo de error
 * @returns Mensaje de error formateado
 */
export function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const processed = processApiError(error);
    return formatErrorMessage(processed);
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'Ocurrió un error inesperado';
}

/**
 * Maneja errores de validación específicos
 * @param statusCode - Código de estado HTTP
 * @param message - Mensaje del servidor
 * @returns Mensaje amigable para el usuario
 */
export function handleValidationError(statusCode: number, message: string | string[]): string {
  if (statusCode !== 400 && statusCode !== 422) {
    return typeof message === 'string' ? message : message.join(', ');
  }

  // Mapeo de mensajes comunes de validación
  const validationMessages: Record<string, string> = {
    'email must be an email': 'El email no tiene un formato válido',
    'password is too short': 'La contraseña es muy corta (mínimo 6 caracteres)',
    'name should not be empty': 'El nombre es requerido',
    'email should not be empty': 'El email es requerido',
    'password should not be empty': 'La contraseña es requerida',
  };

  if (Array.isArray(message)) {
    return message
      .map((msg) => validationMessages[msg.toLowerCase()] || msg)
      .join('\n• ');
  }

  return validationMessages[message.toLowerCase()] || message;
}
