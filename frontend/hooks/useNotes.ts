import { useState, useEffect, useCallback } from 'react';
import { Note, CreateNoteDto, UpdateNoteDto } from '@/lib/types';
import { notesApi } from '@/lib/api/notes';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api/error-handler';

export interface UseNotesReturn {
  notes: Note[];
  loading: boolean;
  error: Error | null;
  createNote: (dto: CreateNoteDto) => Promise<Note | null>;
  updateNote: (id: string, dto: UpdateNoteDto) => Promise<Note | null>;
  deleteNote: (id: string) => Promise<boolean>;
  reloadNotes: () => Promise<void>;
  getNoteById: (id: string) => Note | undefined;
  notesByUser: (userId: string) => Note[];
}

export function useNotes(caseId: string, userId?: string): UseNotesReturn {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notesApi.getAll(caseId, userId);
      // Sort notes by creation date (newest first)
      const sortedNotes = data.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setNotes(sortedNotes);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(extractErrorMessage(err));
      setError(error);
      // El interceptor de axios ya muestra el toast, evitar duplicados
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading notes:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [caseId, userId]);

  useEffect(() => {
    if (caseId) {
      loadNotes();
    }
  }, [caseId, userId, loadNotes]);

  const createNote = useCallback(async (dto: CreateNoteDto): Promise<Note | null> => {
    try {
      const newNote = await notesApi.create(dto);
      setNotes(prevNotes => [newNote, ...prevNotes]);
      toast.success('Nota creada exitosamente');
      return newNote;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error creating note:', err);
      }
      return null;
    }
  }, []);

  const updateNote = useCallback(async (id: string, dto: UpdateNoteDto): Promise<Note | null> => {
    try {
      const updatedNote = await notesApi.update(id, dto);
      setNotes(prevNotes =>
        prevNotes.map(note => (note.id === id ? updatedNote : note))
      );
      toast.success('Nota actualizada exitosamente');
      return updatedNote;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error updating note:', err);
      }
      return null;
    }
  }, []);

  const deleteNote = useCallback(async (id: string): Promise<boolean> => {
    try {
      await notesApi.delete(id);
      setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
      toast.success('Nota eliminada exitosamente');
      return true;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error deleting note:', err);
      }
      return false;
    }
  }, []);

  const reloadNotes = async () => {
    await loadNotes();
  };

  const getNoteById = (id: string): Note | undefined => {
    return notes.find(note => note.id === id);
  };

  const notesByUser = (userId: string): Note[] => {
    return notes.filter(note => note.userId === userId);
  };

  return {
    notes,
    loading,
    error,
    createNote,
    updateNote,
    deleteNote,
    reloadNotes,
    getNoteById,
    notesByUser,
  };
}
