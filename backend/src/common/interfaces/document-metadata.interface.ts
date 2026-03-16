/**
 * Metadata enriquecida para versiones de documentos
 * Esta estructura permite almacenar información generada por agentes de IA
 * y feedback de usuarios humanos durante el proceso de generación de documentos
 */

/**
 * Información generada por el agente de IA
 */
export interface AIGenerationMetadata {
  /** Modelo de IA utilizado (ej: gpt-4, claude-3-opus) */
  model?: string;

  /** Prompt utilizado para la generación */
  prompt?: string;

  /** Contenido o resumen generado */
  contenido?: string;

  /** Parámetros de configuración del modelo */
  parametros?: {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    [key: string]: any;
  };
}

/**
 * Sugerencias y recomendaciones del agente
 */
export interface AgentSuggestions {
  /** Lista de sugerencias para mejorar el documento */
  sugerencias?: string[];

  /** Pasos sugeridos a seguir después de esta etapa */
  siguientesPasos?: string[];

  /** Advertencias o consideraciones importantes */
  advertencias?: string[];

  /** Fundamentos jurídicos relevantes identificados */
  fundamentosJuridicos?: string[];

  /** Jurisprudencia aplicable */
  jurisprudencia?: Array<{
    sentencia: string;
    corte: string;
    año: number;
    relevancia: string;
  }>;

  /** Normativa aplicable */
  normativa?: Array<{
    nombre: string;
    articulos: string[];
    relevancia: string;
  }>;
}

/**
 * Información de edición humana
 */
export interface HumanEditMetadata {
  /** Nombre o ID del editor */
  editor?: string;

  /** Descripción de los cambios realizados */
  cambios?: string;

  /** Indica si la versión fue aprobada */
  aprobado?: boolean;

  /** Comentarios del editor */
  comentarios?: string;

  /** Calificación de la versión (1-5) */
  calificacion?: number;

  /** Tiempo dedicado a la edición (en minutos) */
  tiempoEdicion?: number;
}

/**
 * Información de progreso y etapas
 */
export interface ProgressMetadata {
  /** Etapa actual del documento */
  etapaActual?: string;

  /** Lista de etapas completadas */
  etapasCompletadas?: string[];

  /** Lista de etapas pendientes */
  etapasPendientes?: string[];

  /** Porcentaje de completitud (0-100) */
  porcentajeCompletitud?: number;

  /** Fecha estimada de finalización */
  fechaEstimadaFinalizacion?: string;

  /** Bloqueos o impedimentos actuales */
  bloqueos?: Array<{
    tipo: string;
    descripcion: string;
    critico: boolean;
  }>;
}

/**
 * Feedback específico por sección del documento
 */
export interface SectionFeedback {
  /** Nombre de la sección */
  seccion: string;

  /** Feedback del usuario */
  feedback: string;

  /** Indica si la sección requiere regeneración */
  requiereRegeneracion: boolean;

  /** Prioridad del cambio (1-5) */
  prioridad?: number;
}

/**
 * Metadata completa del documento
 * Combina toda la información de IA, humana y de progreso
 */
export interface DocumentMetadata {
  // Información de generación AI
  ai?: AIGenerationMetadata;

  // Sugerencias del agente
  suggestions?: AgentSuggestions;

  // Información de edición humana
  human?: HumanEditMetadata;

  // Progreso y etapas
  progress?: ProgressMetadata;

  // Feedback por sección
  sectionFeedback?: SectionFeedback[];

  // Campos adicionales personalizados
  [key: string]: any;
}

/**
 * Tipo de etapa en el proceso de generación
 */
export enum DocumentStage {
  RECOPILACION_HECHOS = 'recopilacion_hechos',
  ANALISIS_JURIDICO = 'analisis_juridico',
  REDACCION_INICIAL = 'redaccion_inicial',
  REVISION_ABOGADO = 'revision_abogado',
  REFINAMIENTO_IA = 'refinamiento_ia',
  REVISION_FINAL = 'revision_final',
  APROBADO = 'aprobado',
}

/**
 * Configuración de etapas por tipo de documento
 */
export const DOCUMENT_STAGES_CONFIG: Record<string, DocumentStage[]> = {
  tutela: [
    DocumentStage.RECOPILACION_HECHOS,
    DocumentStage.ANALISIS_JURIDICO,
    DocumentStage.REDACCION_INICIAL,
    DocumentStage.REVISION_ABOGADO,
    DocumentStage.REFINAMIENTO_IA,
    DocumentStage.REVISION_FINAL,
    DocumentStage.APROBADO,
  ],
  derecho_peticion: [
    DocumentStage.RECOPILACION_HECHOS,
    DocumentStage.REDACCION_INICIAL,
    DocumentStage.REVISION_ABOGADO,
    DocumentStage.REVISION_FINAL,
    DocumentStage.APROBADO,
  ],
  accion_popular: [
    DocumentStage.RECOPILACION_HECHOS,
    DocumentStage.ANALISIS_JURIDICO,
    DocumentStage.REDACCION_INICIAL,
    DocumentStage.REVISION_ABOGADO,
    DocumentStage.REFINAMIENTO_IA,
    DocumentStage.REVISION_FINAL,
    DocumentStage.APROBADO,
  ],
  otros: [
    DocumentStage.REDACCION_INICIAL,
    DocumentStage.REVISION_ABOGADO,
    DocumentStage.APROBADO,
  ],
};
