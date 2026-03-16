'use client';

import { DocumentProgress as DocumentProgressType, DocumentStage } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react';

interface DocumentProgressProps {
  progress: DocumentProgressType;
}

const STAGE_LABELS: Record<string, string> = {
  [DocumentStage.RECOPILACION_HECHOS]: 'Recopilación de Hechos',
  [DocumentStage.ANALISIS_JURIDICO]: 'Análisis Jurídico',
  [DocumentStage.REDACCION_INICIAL]: 'Redacción Inicial',
  [DocumentStage.REVISION_ABOGADO]: 'Revisión Abogado',
  [DocumentStage.REFINAMIENTO_IA]: 'Refinamiento IA',
  [DocumentStage.REVISION_FINAL]: 'Revisión Final',
  [DocumentStage.APROBADO]: 'Aprobado',
};

export function DocumentProgress({ progress }: DocumentProgressProps) {
  const getStageStatus = (stage: string): 'completed' | 'current' | 'pending' => {
    if (progress.completedStages.includes(stage)) return 'completed';
    if (progress.currentStage === stage) return 'current';
    return 'pending';
  };

  const getStageIcon = (status: 'completed' | 'current' | 'pending') => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'current':
        return <Clock className="h-5 w-5 text-blue-600 animate-pulse" />;
      case 'pending':
        return <Circle className="h-5 w-5 text-gray-300" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Progreso del Documento</CardTitle>
          <Badge variant={progress.isComplete ? 'default' : 'secondary'}>
            {progress.progressPercentage}% Completado
          </Badge>
        </div>
        <Progress value={progress.progressPercentage} className="mt-2" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Información general */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Tipo de Documento</p>
              <p className="font-medium">{progress.documentType}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total de Versiones</p>
              <p className="font-medium">{progress.totalVersions}</p>
            </div>
          </div>

          {/* Etapas */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Etapas del Proceso</h4>
            <div className="space-y-2">
              {progress.allStages.map((stage, index) => {
                const status = getStageStatus(stage);
                const label = STAGE_LABELS[stage] || stage;

                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                      status === 'current'
                        ? 'border-blue-200 bg-blue-50'
                        : status === 'completed'
                          ? 'border-green-200 bg-green-50'
                          : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    {/* Icono de estado */}
                    <div className="flex-shrink-0">{getStageIcon(status)}</div>

                    {/* Información de la etapa */}
                    <div className="flex-1">
                      <p
                        className={`font-medium text-sm ${
                          status === 'pending' ? 'text-gray-500' : ''
                        }`}
                      >
                        {index + 1}. {label}
                      </p>
                      {status === 'current' && (
                        <p className="text-xs text-blue-600 mt-1">
                          En progreso...
                        </p>
                      )}
                      {status === 'completed' && (
                        <p className="text-xs text-green-600 mt-1">
                          Completada
                        </p>
                      )}
                    </div>

                    {/* Badge de estado */}
                    {status === 'current' && (
                      <Badge variant="outline" className="border-blue-600 text-blue-600">
                        Actual
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Siguiente etapa */}
          {progress.nextStage && !progress.isComplete && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900">
                  Siguiente Etapa
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  {STAGE_LABELS[progress.nextStage] || progress.nextStage}
                </p>
              </div>
            </div>
          )}

          {/* Documento completado */}
          {progress.isComplete && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <p className="text-sm font-medium text-green-900">
                Documento completado y listo para uso
              </p>
            </div>
          )}

          {/* Última versión */}
          {progress.latestVersion && (
            <div className="pt-4 border-t">
              <h4 className="font-medium text-sm mb-2">Última Versión</h4>
              <div className="text-sm space-y-1 text-muted-foreground">
                <p>
                  <span className="font-medium">Versión:</span>{' '}
                  {progress.latestVersion.versionNumber}
                </p>
                <p>
                  <span className="font-medium">Generada por:</span>{' '}
                  {progress.latestVersion.generatedBy === 'ai' ? 'IA' : 'Humano'}
                </p>
                <p>
                  <span className="font-medium">Paso:</span>{' '}
                  {progress.latestVersion.stepName}
                </p>
                <p>
                  <span className="font-medium">Fecha:</span>{' '}
                  {new Date(progress.latestVersion.createdAt).toLocaleDateString('es-CO')}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
