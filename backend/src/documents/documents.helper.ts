import {
  DocumentMetadata,
  DocumentStage,
  DOCUMENT_STAGES_CONFIG,
} from '../common/interfaces/document-metadata.interface';

/**
 * Clase helper para manejar lógica de documentos
 */
export class DocumentsHelper {
  /**
   * Calcula el progreso de un documento basado en su metadata
   */
  static calculateProgress(
    documentType: string,
    metadata: DocumentMetadata,
  ): {
    currentStage: string;
    completedStages: string[];
    pendingStages: string[];
    progressPercentage: number;
  } {
    const stages =
      DOCUMENT_STAGES_CONFIG[documentType] || DOCUMENT_STAGES_CONFIG['otros'];

    const currentStage =
      metadata?.progress?.etapaActual || stages[0] || 'inicio';
    const completedStages = metadata?.progress?.etapasCompletadas || [];
    const pendingStages = stages.filter(
      (stage) =>
        !completedStages.includes(stage) && stage !== currentStage,
    );

    const progressPercentage =
      stages.length > 0
        ? Math.round((completedStages.length / stages.length) * 100)
        : 0;

    return {
      currentStage,
      completedStages,
      pendingStages,
      progressPercentage,
    };
  }

  /**
   * Obtiene la siguiente etapa basada en la actual
   */
  static getNextStage(
    documentType: string,
    currentStage: string,
  ): string | null {
    const stages =
      DOCUMENT_STAGES_CONFIG[documentType] || DOCUMENT_STAGES_CONFIG['otros'];

    const currentIndex = stages.indexOf(currentStage as DocumentStage);

    if (currentIndex === -1 || currentIndex >= stages.length - 1) {
      return null;
    }

    return stages[currentIndex + 1];
  }

  /**
   * Valida si todas las etapas están completadas
   */
  static isDocumentComplete(
    documentType: string,
    metadata: DocumentMetadata,
  ): boolean {
    const stages =
      DOCUMENT_STAGES_CONFIG[documentType] || DOCUMENT_STAGES_CONFIG['otros'];
    const completedStages = metadata?.progress?.etapasCompletadas || [];

    return stages.every((stage) => completedStages.includes(stage));
  }

  /**
   * Obtiene todas las etapas de un tipo de documento
   */
  static getStagesForDocumentType(documentType: string): DocumentStage[] {
    return (
      DOCUMENT_STAGES_CONFIG[documentType] || DOCUMENT_STAGES_CONFIG['otros']
    );
  }

  /**
   * Extrae sugerencias prioritarias de la metadata
   */
  static getPrioritySuggestions(metadata: DocumentMetadata): {
    type: 'sugerencia' | 'advertencia' | 'siguiente_paso';
    content: string;
  }[] {
    const suggestions: {
      type: 'sugerencia' | 'advertencia' | 'siguiente_paso';
      content: string;
    }[] = [];

    // Advertencias (alta prioridad)
    if (metadata?.suggestions?.advertencias) {
      suggestions.push(
        ...metadata.suggestions.advertencias.map((adv) => ({
          type: 'advertencia' as const,
          content: adv,
        })),
      );
    }

    // Siguientes pasos (media prioridad)
    if (metadata?.suggestions?.siguientesPasos) {
      suggestions.push(
        ...metadata.suggestions.siguientesPasos.map((paso) => ({
          type: 'siguiente_paso' as const,
          content: paso,
        })),
      );
    }

    // Sugerencias generales (baja prioridad)
    if (metadata?.suggestions?.sugerencias) {
      suggestions.push(
        ...metadata.suggestions.sugerencias.map((sug) => ({
          type: 'sugerencia' as const,
          content: sug,
        })),
      );
    }

    return suggestions;
  }

  /**
   * Genera un resumen de la versión para mostrar en UI
   */
  static getVersionSummary(version: any): {
    generatedBy: string;
    editor: string;
    changes: string;
    isApproved: boolean;
    hasWarnings: boolean;
    suggestionCount: number;
  } {
    const metadata = version.metadata as DocumentMetadata;

    return {
      generatedBy: version.generatedBy,
      editor:
        metadata?.human?.editor ||
        version.generatedByUser?.name ||
        'Sistema',
      changes: metadata?.human?.cambios || 'Sin cambios especificados',
      isApproved: metadata?.human?.aprobado || false,
      hasWarnings: (metadata?.suggestions?.advertencias?.length || 0) > 0,
      suggestionCount:
        (metadata?.suggestions?.sugerencias?.length || 0) +
        (metadata?.suggestions?.advertencias?.length || 0) +
        (metadata?.suggestions?.siguientesPasos?.length || 0),
    };
  }
}
