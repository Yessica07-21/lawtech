'use client';

import { useState } from 'react';
import { CaseFile, DocumentVersion, TimelineEvent, CreateTimelineEventDto } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Upload,
  Edit3,
  Calendar,
  FileText,
  Gavel,
  Bell,
  Scale,
  AlertCircle,
  CheckCircle,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';

interface UnifiedTimelineEvent {
  id: string;
  type: 'file' | 'document_version' | 'timeline_event';
  date: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  metadata?: any;
  data: CaseFile | DocumentVersion | TimelineEvent;
}

interface EnhancedTimelineProps {
  caseId: string;
  caseFiles?: CaseFile[];
  documentVersions?: DocumentVersion[];
  timelineEvents?: TimelineEvent[];
  onEventCreated?: (event: TimelineEvent) => void;
}

const eventTypeConfig = {
  audiencia: { icon: Gavel, color: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30', label: 'Audiencia' },
  notificacion: { icon: Bell, color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30', label: 'Notificación' },
  presentacion: { icon: FileText, color: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30', label: 'Presentación' },
  resolucion: { icon: CheckCircle, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30', label: 'Resolución' },
  recurso: { icon: Scale, color: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30', label: 'Recurso' },
  apelacion: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30', label: 'Apelación' },
  sentencia: { icon: Gavel, color: 'text-gray-900 dark:text-gray-100 bg-gray-200 dark:bg-gray-700', label: 'Sentencia' },
  otro: { icon: Calendar, color: 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800', label: 'Otro' },
};

export function EnhancedTimeline({
  caseId,
  caseFiles = [],
  documentVersions = [],
  timelineEvents = [],
  onEventCreated,
}: EnhancedTimelineProps) {
  const [filter, setFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: 'audiencia',
    description: '',
    metadata: {} as any,
  });

  const allEvents: UnifiedTimelineEvent[] = [
    ...caseFiles.map(file => ({
      id: file.id,
      type: 'file' as const,
      date: file.createdAt,
      title: `Archivo: ${file.originalName}`,
      description: `Tipo: ${file.fileType} - ${file.kind === 'input' ? 'Entrada' : 'Artefacto'}`,
      icon: <Upload className="h-4 w-4" />,
      color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
      data: file,
    })),
    ...documentVersions.map(version => ({
      id: version.id,
      type: 'document_version' as const,
      date: version.createdAt,
      title: `Documento v${version.versionNumber}`,
      description: `Generado por: ${version.generatedBy} - ${version.stepName}`,
      icon: <Edit3 className="h-4 w-4" />,
      color: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30',
      metadata: version.metadata,
      data: version,
    })),
    ...timelineEvents.map(event => {
      const config = eventTypeConfig[event.type as keyof typeof eventTypeConfig] || eventTypeConfig.otro;
      const Icon = config.icon;
      return {
        id: event.id,
        type: 'timeline_event' as const,
        date: event.createdAt,
        title: event.description,
        description: `Evento: ${config.label}`,
        icon: <Icon className="h-4 w-4" />,
        color: config.color,
        metadata: event.metadata,
        data: event,
      };
    }),
  ];

  const filteredEvents =
    filter === 'all'
      ? allEvents
      : allEvents.filter(e => e.type === filter);

  const sortedEvents = [...filteredEvents].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleCreateEvent = () => {
    if (!formData.description.trim()) {
      toast.error('La descripción es requerida');
      return;
    }

    const newEvent: CreateTimelineEventDto = {
      caseId,
      type: formData.type,
      description: formData.description,
      metadata: formData.metadata,
    };

    if (onEventCreated) {
      onEventCreated({
        id: '',
        ...newEvent,
        createdAt: new Date().toISOString(),
      } as TimelineEvent);
    }

    setFormData({ type: 'audiencia', description: '', metadata: {} });
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Línea de Tiempo</h3>
          <p className="text-sm text-muted-foreground">
            {sortedEvents.length} eventos registrados
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los eventos</SelectItem>
              <SelectItem value="timeline_event">Eventos legales</SelectItem>
              <SelectItem value="file">Archivos</SelectItem>
              <SelectItem value="document_version">Documentos</SelectItem>
            </SelectContent>
          </Select>
          {onEventCreated && (
            <Button onClick={() => setIsDialogOpen(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Evento
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No hay eventos en la línea de tiempo</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedEvents.map((event, index) => (
              <div key={event.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${event.color}`}
                  >
                    {event.icon}
                  </div>
                  {index < sortedEvents.length - 1 && (
                    <div className="h-full w-px bg-border mt-2" />
                  )}
                </div>

                <Card className="flex-1 mb-4">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{event.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {event.type === 'file'
                              ? 'Archivo'
                              : event.type === 'document_version'
                              ? 'Documento'
                              : 'Evento'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {event.description}
                        </p>
                        {event.metadata && Object.keys(event.metadata).length > 0 && (
                          <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="metadata" className="border-none">
                              <AccordionTrigger className="py-2 text-xs text-muted-foreground hover:no-underline">
                                <span className="flex items-center gap-1">
                                  Ver detalles <ChevronDown className="h-3 w-3" />
                                </span>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="bg-muted/50 rounded-md p-3 text-xs space-y-1">
                                  {Object.entries(event.metadata).map(([key, value]) => (
                                    <div key={key} className="flex gap-2">
                                      <span className="font-medium capitalize">
                                        {key.replace(/_/g, ' ')}:
                                      </span>
                                      <span className="text-muted-foreground">
                                        {typeof value === 'object'
                                          ? JSON.stringify(value)
                                          : String(value)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                        {format(new Date(event.date), "d 'de' MMM, HH:mm", {
                          locale: es,
                        })}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-h-screen sm:max-w-[600px] sm:max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Nuevo Evento en la Línea de Tiempo</DialogTitle>
            <DialogDescription>
              Registre un nuevo evento legal o administrativo del caso
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Evento</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="audiencia">Audiencia</SelectItem>
                  <SelectItem value="notificacion">Notificación</SelectItem>
                  <SelectItem value="presentacion">Presentación</SelectItem>
                  <SelectItem value="resolucion">Resolución</SelectItem>
                  <SelectItem value="recurso">Recurso</SelectItem>
                  <SelectItem value="apelacion">Apelación</SelectItem>
                  <SelectItem value="sentencia">Sentencia</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describa el evento..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateEvent}>Crear Evento</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
