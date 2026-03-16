'use client';

import { CaseFile, DocumentVersion } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FileText, Upload, Edit3 } from 'lucide-react';

interface TimelineEvent {
  id: string;
  type: 'file' | 'document_version';
  date: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface CaseTimelineProps {
  caseFiles?: CaseFile[];
  documentVersions?: DocumentVersion[];
}

export function CaseTimeline({ caseFiles = [], documentVersions = [] }: CaseTimelineProps) {
  const events: TimelineEvent[] = [];

  caseFiles.forEach((file) => {
    events.push({
      id: file.id,
      type: 'file',
      date: file.createdAt,
      title: `Archivo cargado: ${file.originalName}`,
      description: `Tipo: ${file.fileType} - ${file.kind === 'input' ? 'Entrada' : 'Artefacto'}`,
      icon: <Upload className="h-4 w-4" />,
    });
  });

  documentVersions.forEach((version) => {
    events.push({
      id: version.id,
      type: 'document_version',
      date: version.createdAt,
      title: `Nueva versión de documento (v${version.versionNumber})`,
      description: `Generado por: ${version.generatedBy} - Paso: ${version.stepName}`,
      icon: <Edit3 className="h-4 w-4" />,
    });
  });

  events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">No hay eventos en la línea de tiempo</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event, index) => (
        <div key={event.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              {event.icon}
            </div>
            {index < events.length - 1 && (
              <div className="h-full w-px bg-border mt-2" />
            )}
          </div>
          <div className="flex-1 pb-8">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{event.title}</h4>
              <span className="text-sm text-muted-foreground">
                {format(new Date(event.date), 'dd/MM/yyyy HH:mm', { locale: es })}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
