'use client';

import { useState } from 'react';
import { CaseFile, DocumentVersion, TimelineEvent, CreateTimelineEventDto } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  Edit3,
  Calendar as CalendarIcon,
  FileText,
  Gavel,
  Bell,
  Scale,
  AlertCircle,
  CheckCircle,
  Plus,
  ChevronDown,
  Clock,
  List,
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, parseISO } from 'date-fns';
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

interface EnhancedTimelineWithCalendarProps {
  caseId: string;
  caseFiles?: CaseFile[];
  documentVersions?: DocumentVersion[];
  timelineEvents?: TimelineEvent[];
  onEventCreated?: (event: TimelineEvent) => void;
}

const eventTypeConfig = {
  audiencia: { icon: Gavel, color: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30', label: 'Audiencia' },
  notificacion: { icon: Bell, color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30', label: 'Notificacion' },
  presentacion: { icon: FileText, color: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30', label: 'Presentacion' },
  resolucion: { icon: CheckCircle, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30', label: 'Resolucion' },
  recurso: { icon: Scale, color: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30', label: 'Recurso' },
  apelacion: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30', label: 'Apelacion' },
  sentencia: { icon: Gavel, color: 'text-gray-900 dark:text-gray-100 bg-gray-200 dark:bg-gray-700', label: 'Sentencia' },
  otro: { icon: CalendarIcon, color: 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800', label: 'Otro' },
};

export function EnhancedTimelineWithCalendar({
  caseId,
  caseFiles = [],
  documentVersions = [],
  timelineEvents = [],
  onEventCreated,
}: EnhancedTimelineWithCalendarProps) {
  const [filter, setFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar'>('timeline');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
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
      toast.error('La descripcion es requerida');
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

  // Calendar functions
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventsForDay = (day: Date) => {
    return sortedEvents.filter(event => {
      const eventDate = parseISO(event.date);
      return isSameDay(eventDate, day);
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(selectedMonth);
    newMonth.setMonth(selectedMonth.getMonth() + (direction === 'prev' ? -1 : 1));
    setSelectedMonth(newMonth);
  };

  const CalendarView = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold">
          {format(selectedMonth, 'MMMM yyyy', { locale: es })}
        </h4>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
            Anterior
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSelectedMonth(new Date())}>
            Hoy
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
            Siguiente
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'].map(day => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {monthDays.map((day, index) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonth(day, selectedMonth);
          const isCurrentDay = isToday(day);

          return (
            <Card
              key={index}
              className={`min-h-[100px] p-2 ${
                !isCurrentMonth ? 'opacity-30' : ''
              } ${isCurrentDay ? 'ring-2 ring-primary' : ''}`}
            >
              <div className="flex flex-col h-full">
                <div className={`text-sm font-medium mb-1 ${isCurrentDay ? 'text-primary' : ''}`}>
                  {format(day, 'd')}
                </div>
                <div className="flex-1 space-y-1 overflow-hidden">
                  {dayEvents.slice(0, 3).map(event => (
                    <div
                      key={event.id}
                      className={`text-xs p-1 rounded truncate ${event.color}`}
                      title={event.title}
                    >
                      <div className="flex items-center gap-1">
                        {event.icon}
                        <span className="truncate">{event.title}</span>
                      </div>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground">
                      +{dayEvents.length - 3} mas
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );

  const TimelineView = () => (
    <div className="relative">
      {sortedEvents.length === 0 ? (
        <div className="text-center py-12">
          <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">No hay eventos en la linea de tiempo</p>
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
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Linea de Tiempo</h3>
          <p className="text-sm text-muted-foreground">
            {sortedEvents.length} eventos registrados
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="w-auto">
            <TabsList>
              <TabsTrigger value="timeline" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                <span className="hidden sm:inline">Lista</span>
              </TabsTrigger>
              <TabsTrigger value="calendar" className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Calendario</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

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
              <span className="hidden sm:inline">Nuevo Evento</span>
              <span className="sm:hidden">Nuevo</span>
            </Button>
          )}
        </div>
      </div>

      {viewMode === 'timeline' ? <TimelineView /> : <CalendarView />}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-h-screen sm:max-w-[600px] sm:max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Nuevo Evento en la Linea de Tiempo</DialogTitle>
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
                  <SelectItem value="notificacion">Notificacion</SelectItem>
                  <SelectItem value="presentacion">Presentacion</SelectItem>
                  <SelectItem value="resolucion">Resolucion</SelectItem>
                  <SelectItem value="recurso">Recurso</SelectItem>
                  <SelectItem value="apelacion">Apelacion</SelectItem>
                  <SelectItem value="sentencia">Sentencia</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripcion</Label>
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
