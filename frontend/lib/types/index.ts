// Enums
export enum UserRole {
  ADMIN = 'admin',
  ABOGADA = 'abogada',
  ASISTENTE = 'asistente',
}

export enum CaseType {
  TUTELA = 'tutela',
  DERECHO_PETICION = 'derecho_peticion',
  ACCION_POPULAR = 'accion_popular',
  OTROS = 'otros',
}

export enum CaseStatus {
  INTAKE = 'intake',
  EN_PROCESO = 'en_proceso',
  EN_REVISION = 'en_revision',
  CERRADO = 'cerrado',
}

export enum DocumentType {
  TUTELA = 'tutela',
  DERECHO_PETICION = 'derecho_peticion',
  ACTA_CONCILIACION = 'acta_conciliacion',
  DEMANDA_EJECUTIVA = 'demanda_ejecutiva',
  DEMANDA_ORDINARIA_ADMINISTRATIVA = 'demanda_ordinaria_administrativa',
  DEMANDA_ORDINARIA_CIVIL = 'demanda_ordinaria_civil',
  DENUNCIA_PENAL = 'denuncia_penal',
  ANEXO = 'anexo',
  OTROS = 'otros',
}

export enum DocumentStatus {
  BORRADOR = 'borrador',
  EN_REVISION = 'en_revision',
  FINAL = 'final',
}

export enum FileKind {
  INPUT = 'input',
  ARTIFACT = 'artifact',
}

export enum FileType {
  // Input types (materia prima)
  PDF = 'pdf',
  AUDIO = 'audio',
  AUDIO_LLAMADA = 'audio_llamada',
  IMAGEN = 'imagen',
  FOTOGRAFIA = 'fotografia',
  CARTA = 'carta',
  DOCUMENTO_SOPORTE = 'documento_soporte',
  ACTA = 'acta',
  CONTRATO = 'contrato',
  FACTURA = 'factura',
  HISTORIA_CLINICA = 'historia_clinica',
  // Artifact types (procesados por AI)
  TRANSCRIPTION = 'transcription',
  OCR = 'ocr',
  RESUMEN = 'resumen',
  ANALISIS = 'analisis',
}

export enum GeneratedBy {
  AI = 'ai',
  HUMAN = 'human',
  SYSTEM = 'system',
}

export enum FactType {
  HECHO = 'hecho',
  FECHA = 'fecha',
  NOMBRE = 'nombre',
  PRETENSION = 'pretension',
  CONTEXTO = 'contexto',
}

export enum TimelineEventType {
  AUDIENCIA = 'audiencia',
  NOTIFICACION = 'notificacion',
  PRESENTACION = 'presentacion',
  RESOLUCION = 'resolucion',
  RECURSO = 'recurso',
  APELACION = 'apelacion',
  SENTENCIA = 'sentencia',
  OTRO = 'otro',
}

// Models
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  documentId: string;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
  cases?: Case[];
}

export interface Case {
  id: string;
  clientId: string;
  createdById: string;
  caseType: CaseType;
  status: CaseStatus;
  title: string;
  description: string;
  contextJson?: any;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  createdBy?: User;
  documents?: Document[];
  caseFiles?: CaseFile[];
}

export interface CaseFile {
  id: string;
  caseId: string;
  kind: FileKind;
  fileType: FileType;
  fileUrl: string;
  originalName: string;
  metadata?: any;
  createdAt: string;
  case?: Case;
}

export interface Document {
  id: string;
  caseId: string;
  documentType: DocumentType;
  title: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
  case?: Case;
  versions?: DocumentVersion[];
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  fileUrl: string;
  generatedBy: GeneratedBy;
  generatedByUserId?: string;
  stepName: string;
  metadata?: DocumentMetadata;
  createdAt: string;
  document?: Document;
  generatedByUser?: User;
}

// Document Metadata Interfaces
export interface AIGenerationMetadata {
  model?: string;
  prompt?: string;
  contenido?: string;
  parametros?: {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    [key: string]: any;
  };
}

export interface AgentSuggestions {
  sugerencias?: string[];
  siguientesPasos?: string[];
  advertencias?: string[];
  fundamentosJuridicos?: string[];
  jurisprudencia?: Array<{
    sentencia: string;
    corte: string;
    año: number;
    relevancia: string;
  }>;
  normativa?: Array<{
    nombre: string;
    articulos: string[];
    relevancia: string;
  }>;
}

export interface HumanEditMetadata {
  editor?: string;
  cambios?: string;
  aprobado?: boolean;
  comentarios?: string;
  calificacion?: number;
  tiempoEdicion?: number;
}

export interface ProgressMetadata {
  etapaActual?: string;
  etapasCompletadas?: string[];
  etapasPendientes?: string[];
  porcentajeCompletitud?: number;
  fechaEstimadaFinalizacion?: string;
  bloqueos?: Array<{
    tipo: string;
    descripcion: string;
    critico: boolean;
  }>;
}

export interface SectionFeedback {
  seccion: string;
  feedback: string;
  requiereRegeneracion: boolean;
  prioridad?: number;
}

export interface DocumentMetadata {
  ai?: AIGenerationMetadata;
  suggestions?: AgentSuggestions;
  human?: HumanEditMetadata;
  progress?: ProgressMetadata;
  sectionFeedback?: SectionFeedback[];
  [key: string]: any;
}

export enum DocumentStage {
  RECOPILACION_HECHOS = 'recopilacion_hechos',
  ANALISIS_JURIDICO = 'analisis_juridico',
  REDACCION_INICIAL = 'redaccion_inicial',
  REVISION_ABOGADO = 'revision_abogado',
  REFINAMIENTO_IA = 'refinamiento_ia',
  REVISION_FINAL = 'revision_final',
  APROBADO = 'aprobado',
}

export interface DocumentProgress {
  documentId: string;
  documentType: DocumentType;
  documentTitle: string;
  documentStatus: DocumentStatus;
  currentStage: string;
  completedStages: string[];
  pendingStages: string[];
  progressPercentage: number;
  nextStage: string | null;
  totalVersions: number;
  latestVersion?: {
    id: string;
    versionNumber: number;
    generatedBy: GeneratedBy;
    stepName: string;
    createdAt: string;
  };
  isComplete: boolean;
  allStages: string[];
}

// DTOs for API requests
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface CreateClientDto {
  name: string;
  documentId: string;
  email: string;
  phone: string;
}

export interface UpdateClientDto {
  name?: string;
  documentId?: string;
  email?: string;
  phone?: string;
}

export interface CreateCaseDto {
  clientId: string;
  createdById: string;
  caseType: CaseType;
  status: CaseStatus;
  title: string;
  description: string;
  contextJson?: any;
}

export interface UpdateCaseDto {
  clientId?: string;
  caseType?: CaseType;
  status?: CaseStatus;
  title?: string;
  description?: string;
  contextJson?: any;
}

export interface CreateDocumentDto {
  caseId: string;
  documentType: DocumentType;
  title: string;
  status: DocumentStatus;
}

export interface UpdateDocumentDto {
  documentType?: DocumentType;
  title?: string;
  status?: DocumentStatus;
}

export interface CreateCaseFileDto {
  caseId: string;
  kind: FileKind;
  fileType: FileType;
  fileUrl: string;
  originalName: string;
  metadata?: any;
}

export interface UpdateCaseFileDto {
  kind?: FileKind;
  fileType?: FileType;
  fileUrl?: string;
  originalName?: string;
  metadata?: any;
}

export interface CreateDocumentVersionDto {
  documentId: string;
  versionNumber: number;
  fileUrl: string;
  generatedBy: GeneratedBy;
  generatedByUserId?: string;
  stepName: string;
  metadata?: any;
}

export interface UpdateDocumentVersionDto {
  versionNumber?: number;
  fileUrl?: string;
  generatedBy?: GeneratedBy;
  generatedByUserId?: string;
  stepName?: string;
  metadata?: any;
}

// API Response types
export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface CaseFilterParams extends PaginationParams {
  status?: CaseStatus;
  caseType?: CaseType;
  clientId?: string;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Context for multiagent AI system
export interface CaseContextFile {
  id: string;
  type: string;
  url: string;
  originalName: string;
  metadata?: any;
  createdAt: string;
}

export interface CaseContextFact {
  id: string;
  content: string;
  type: string;
  order: number;
}

export interface CaseContext {
  caseId: string;
  title: string;
  description: string;
  caseType: CaseType;
  status: CaseStatus;
  contextJson?: any;
  client: {
    id: string;
    name: string;
    documentId: string;
    email: string;
    phone: string;
  };
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  files: {
    total: number;
    byType: Record<string, CaseContextFile[]>;
    all: CaseContextFile[];
  };
  relevantFacts: CaseContextFact[];
}

export interface Fact {
  id: string;
  caseId: string;
  caseFileId?: string;
  content: string;
  type: string;
  isRelevant: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  case?: Case;
  caseFile?: CaseFile;
}

export interface Note {
  id: string;
  caseId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  case?: Case;
  user?: User;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  type: string;
  description: string;
  metadata?: any;
  createdAt: string;
  case?: Case;
}

// Facts DTOs
export interface CreateFactDto {
  caseId: string;
  caseFileId?: string;
  content: string;
  type: string;
  isRelevant?: boolean;
  order: number;
}

export interface UpdateFactDto {
  caseFileId?: string;
  content?: string;
  type?: string;
  isRelevant?: boolean;
  order?: number;
}

// Notes DTOs
export interface CreateNoteDto {
  caseId: string;
  userId: string;
  content: string;
}

export interface UpdateNoteDto {
  content?: string;
}

// Timeline Events DTOs
export interface CreateTimelineEventDto {
  caseId: string;
  type: string;
  description: string;
  metadata?: any;
}

export interface UpdateTimelineEventDto {
  type?: string;
  description?: string;
  metadata?: any;
}

// Tags
export interface Tag {
  id: string;
  name: string;
  color: string; // hex color like #3b82f6
  createdAt: string;
  updatedAt: string;
}

export interface CreateTagDto {
  name: string;
  color: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
}

export interface CaseTag {
  id: string;
  caseId: string;
  tagId: string;
  tag?: Tag;
  createdAt: string;
}

// Upload DTOs and Responses
export interface UploadFileDto {
  caseId: string;
  kind: FileKind;
  fileType: FileType;
  description?: string;
  metadata?: Record<string, any>;
  version?: string;
  relatedFileId?: string;
}

export interface UploadFileResponse {
  success: boolean;
  data: CaseFile;
  upload: {
    url: string;
    key: string;
    size: number;
  };
}

export interface UploadMultipleFilesResponse {
  success: boolean;
  uploaded: number;
  failed: number;
  results: UploadFileResponse[];
  errors: Array<{
    filename: string;
    error: string;
  }>;
}

export interface UploadProgressCallback {
  (progress: number, file: File): void;
}

// Notification types
export enum EstadoDocumento {
  APTO = 'APTO',
  APTO_CON_OBSERVACIONES = 'APTO_CON_OBSERVACIONES',
  NO_APTO = 'NO_APTO',
}

export interface Hallazgo {
  // Campos en minúsculas (formato original)
  seccion?: string;
  descripcion?: string;
  severidad?: 'alta' | 'media' | 'baja';
  recomendacion?: string;

  // Campos en MAYÚSCULAS (formato n8n)
  SECCION?: string;
  TIPO?: string;
  DESCRIPCION?: string;
  GRAVEDAD?: 'ALTA' | 'MEDIA' | 'BAJA';
  REQUIERE_CORRECCION?: boolean;
}

export interface NotificationMetadata {
  caseId?: string;
  documentUrl?: string;
  documentType?: string;
  estado?: EstadoDocumento;
  riesgo?: string;
  observacionesGenerales?: string;
  hallazgos?: Hallazgo[];
  camposFaltantes?: string[];
  variablesNoReemplazadas?: string[];
  accionesDisponibles?: string[];
  recomendacionFinal?: string;
  [key: string]: any;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedId?: string;
  relatedType?: string;
  metadata?: NotificationMetadata;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}
