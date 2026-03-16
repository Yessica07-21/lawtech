'use client';

import { DocumentVersion, DocumentMetadata } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bot,
  User,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface DocumentVersionHistoryProps {
  versions: DocumentVersion[];
  onDownload?: (version: DocumentVersion) => void;
}

interface VersionItemProps {
  version: DocumentVersion;
  isLatest: boolean;
  onDownload?: (version: DocumentVersion) => void;
}

function VersionItem({ version, isLatest, onDownload }: VersionItemProps) {
  const [expanded, setExpanded] = useState(isLatest);
  const metadata = version.metadata as DocumentMetadata | undefined;

  const isAI = version.generatedBy === 'ai';
  const isApproved = metadata?.human?.aprobado || false;
  const hasSuggestions = (metadata?.suggestions?.sugerencias?.length || 0) > 0 ||
                        (metadata?.suggestions?.advertencias?.length || 0) > 0 ||
                        (metadata?.suggestions?.siguientesPasos?.length || 0) > 0;

  return (
    <div className={`border rounded-lg p-4 ${isLatest ? 'border-primary bg-primary/5' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Icono de quien generó */}
          <div className={`p-2 rounded-full ${isAI ? 'bg-blue-100' : 'bg-green-100'}`}>
            {isAI ? (
              <Bot className="h-5 w-5 text-blue-600" />
            ) : (
              <User className="h-5 w-5 text-green-600" />
            )}
          </div>

          {/* Info principal */}
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold">Versión {version.versionNumber}</h4>
              {isLatest && (
                <Badge variant="default" className="text-xs">
                  Última
                </Badge>
              )}
              {isApproved && (
                <Badge variant="default" className="bg-green-600 text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Aprobada
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {isAI ? 'Generado por IA' : `Editado por ${version.generatedByUser?.name || 'Usuario'}`}
            </p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(version.createdAt), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
            </p>
          </div>
        </div>

        {/* Badges de estado */}
        <div className="flex items-center gap-2">
          {hasSuggestions && (
            <Badge variant="outline" className="text-xs">
              <AlertCircle className="h-3 w-3 mr-1" />
              Tiene sugerencias
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Paso/Etapa */}
      <div className="mb-3">
        <Badge variant="secondary" className="text-xs">
          <Clock className="h-3 w-3 mr-1" />
          {version.stepName}
        </Badge>
      </div>

      {/* Detalles expandibles */}
      {expanded && (
        <div className="space-y-4 mt-4 pt-4 border-t">
          {/* Información del modelo AI */}
          {metadata?.ai && (
            <div>
              <h5 className="text-sm font-semibold mb-2">Información de IA</h5>
              <div className="text-sm space-y-1 text-muted-foreground">
                {metadata.ai.model && (
                  <p>
                    <span className="font-medium">Modelo:</span> {metadata.ai.model}
                  </p>
                )}
                {metadata.ai.contenido && (
                  <p className="mt-2">
                    <span className="font-medium">Contenido:</span>
                    <br />
                    <span className="text-xs">{metadata.ai.contenido}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Cambios humanos */}
          {metadata?.human && (
            <div>
              <h5 className="text-sm font-semibold mb-2">Edición Humana</h5>
              <div className="text-sm space-y-1 text-muted-foreground">
                {metadata.human.editor && (
                  <p>
                    <span className="font-medium">Editor:</span> {metadata.human.editor}
                  </p>
                )}
                {metadata.human.cambios && (
                  <p>
                    <span className="font-medium">Cambios:</span> {metadata.human.cambios}
                  </p>
                )}
                {metadata.human.comentarios && (
                  <p>
                    <span className="font-medium">Comentarios:</span> {metadata.human.comentarios}
                  </p>
                )}
                {metadata.human.calificacion && (
                  <p>
                    <span className="font-medium">Calificación:</span>{' '}
                    {'⭐'.repeat(metadata.human.calificacion)}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Sugerencias */}
          {metadata?.suggestions && hasSuggestions && (
            <div>
              <h5 className="text-sm font-semibold mb-2">Sugerencias del Agente</h5>
              <div className="space-y-3">
                {/* Advertencias */}
                {metadata.suggestions.advertencias && metadata.suggestions.advertencias.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-amber-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      Advertencias
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside text-amber-800">
                      {metadata.suggestions.advertencias.map((adv, idx) => (
                        <li key={idx}>{adv}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Siguientes pasos */}
                {metadata.suggestions.siguientesPasos && metadata.suggestions.siguientesPasos.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-blue-900 mb-2">
                      Siguientes Pasos Sugeridos
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside text-blue-800">
                      {metadata.suggestions.siguientesPasos.map((paso, idx) => (
                        <li key={idx}>{paso}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sugerencias generales */}
                {metadata.suggestions.sugerencias && metadata.suggestions.sugerencias.length > 0 && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-purple-900 mb-2">
                      Sugerencias de Mejora
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside text-purple-800">
                      {metadata.suggestions.sugerencias.map((sug, idx) => (
                        <li key={idx}>{sug}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Fundamentos jurídicos */}
                {metadata.suggestions.fundamentosJuridicos && metadata.suggestions.fundamentosJuridicos.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-green-900 mb-2">
                      Fundamentos Jurídicos Identificados
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside text-green-800">
                      {metadata.suggestions.fundamentosJuridicos.map((fund, idx) => (
                        <li key={idx}>{fund}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Botón de descarga */}
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => onDownload?.(version)}
            >
              <Download className="h-4 w-4 mr-2" />
              Descargar esta versión
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DocumentVersionHistory({ versions, onDownload }: DocumentVersionHistoryProps) {
  if (!versions || versions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">No hay versiones</p>
          <p className="text-sm text-muted-foreground mt-1">
            Este documento aún no tiene versiones generadas
          </p>
        </CardContent>
      </Card>
    );
  }

  // Ordenar versiones por número (más reciente primero)
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Historial de Versiones</CardTitle>
          <Badge variant="secondary">
            {versions.length} {versions.length === 1 ? 'versión' : 'versiones'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-4">
            {sortedVersions.map((version, index) => (
              <VersionItem
                key={version.id}
                version={version}
                isLatest={index === 0}
                onDownload={onDownload}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
