import { useState, useEffect } from 'react';
import { TimelineEvent, CreateTimelineEventDto, UpdateTimelineEventDto } from '@/lib/types';
import { timelineEventsApi } from '@/lib/api/timeline-events';
import { toast } from 'sonner';

export interface UseTimelineEventsReturn {
  events: TimelineEvent[];
  loading: boolean;
  error: Error | null;
  createEvent: (dto: CreateTimelineEventDto) => Promise<TimelineEvent | null>;
  updateEvent: (id: string, dto: UpdateTimelineEventDto) => Promise<TimelineEvent | null>;
  deleteEvent: (id: string) => Promise<boolean>;
  reloadEvents: () => Promise<void>;
  getEventById: (id: string) => TimelineEvent | undefined;
  eventsByType: (type: string) => TimelineEvent[];
}

export function useTimelineEvents(caseId: string, eventType?: string): UseTimelineEventsReturn {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await timelineEventsApi.getAll(caseId, eventType);
      // Sort events by creation date (newest first)
      const sortedEvents = data.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setEvents(sortedEvents);
    } catch (err: any) {
      setError(err);
      toast.error('Error al cargar eventos');
      console.error('Error loading timeline events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (caseId) {
      loadEvents();
    }
  }, [caseId, eventType]);

  const createEvent = async (dto: CreateTimelineEventDto): Promise<TimelineEvent | null> => {
    try {
      const newEvent = await timelineEventsApi.create(dto);
      setEvents(prevEvents => [newEvent, ...prevEvents]);
      toast.success('Evento creado exitosamente');
      return newEvent;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al crear evento');
      console.error('Error creating event:', err);
      return null;
    }
  };

  const updateEvent = async (id: string, dto: UpdateTimelineEventDto): Promise<TimelineEvent | null> => {
    try {
      const updatedEvent = await timelineEventsApi.update(id, dto);
      setEvents(prevEvents =>
        prevEvents.map(event => (event.id === id ? updatedEvent : event))
      );
      toast.success('Evento actualizado exitosamente');
      return updatedEvent;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al actualizar evento');
      console.error('Error updating event:', err);
      return null;
    }
  };

  const deleteEvent = async (id: string): Promise<boolean> => {
    try {
      await timelineEventsApi.delete(id);
      setEvents(prevEvents => prevEvents.filter(event => event.id !== id));
      toast.success('Evento eliminado exitosamente');
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al eliminar evento');
      console.error('Error deleting event:', err);
      return false;
    }
  };

  const reloadEvents = async () => {
    await loadEvents();
  };

  const getEventById = (id: string): TimelineEvent | undefined => {
    return events.find(event => event.id === id);
  };

  const eventsByType = (type: string): TimelineEvent[] => {
    return events.filter(event => event.type === type);
  };

  return {
    events,
    loading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
    reloadEvents,
    getEventById,
    eventsByType,
  };
}
