/**
 * Tipos de errores de la API
 */

/**
 * Estructura de error estándar de NestJS
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp?: string;
  path?: string;
  method?: string;
}

/**
 * Códigos de estado HTTP y sus significados
 */
export enum HttpStatusCode {
  // Client Errors (4xx)
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,

  // Server Errors (5xx)
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

/**
 * Tipos de errores categorizados
 */
export type ErrorCategory =
  | 'validation'    // 400 - Datos inválidos
  | 'authentication' // 401 - No autenticado
  | 'authorization'  // 403 - Sin permisos
  | 'not_found'      // 404 - Recurso no encontrado
  | 'conflict'       // 409 - Conflicto (ej: email duplicado)
  | 'rate_limit'     // 429 - Demasiadas peticiones
  | 'server'         // 500 - Error del servidor
  | 'network';       // Sin respuesta del servidor

/**
 * Interfaz para errores procesados
 */
export interface ProcessedError {
  category: ErrorCategory;
  statusCode: number;
  title: string;
  message: string;
  details?: string[];
  shouldLogout?: boolean;
  shouldRetry?: boolean;
}

/**
 * Mapeo de status codes a categorías
 */
export const ERROR_CATEGORY_MAP: Record<number, ErrorCategory> = {
  400: 'validation',
  401: 'authentication',
  403: 'authorization',
  404: 'not_found',
  409: 'conflict',
  422: 'validation',
  429: 'rate_limit',
  500: 'server',
  502: 'server',
  503: 'server',
  504: 'server',
};

/**
 * Mensajes de error por defecto para cada categoría
 */
export const DEFAULT_ERROR_MESSAGES: Record<ErrorCategory, { title: string; message: string }> = {
  validation: {
    title: 'Datos inválidos',
    message: 'Por favor verifica que todos los campos estén correctamente diligenciados.',
  },
  authentication: {
    title: 'Sesión expirada',
    message: 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
  },
  authorization: {
    title: 'Acceso denegado',
    message: 'No tienes permisos para realizar esta acción.',
  },
  not_found: {
    title: 'No encontrado',
    message: 'El recurso que buscas no existe o fue eliminado.',
  },
  conflict: {
    title: 'Conflicto',
    message: 'Ya existe un recurso con estos datos.',
  },
  rate_limit: {
    title: 'Demasiadas peticiones',
    message: 'Has excedido el límite de peticiones. Por favor espera un momento.',
  },
  server: {
    title: 'Error del servidor',
    message: 'Ocurrió un error en el servidor. Por favor intenta nuevamente.',
  },
  network: {
    title: 'Error de conexión',
    message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
  },
};
