'use client';

import { useState } from 'react';
import { Note, CreateNoteDto } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, X, Edit2, Check } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';

interface StickyNotesWallProps {
  caseId: string;
  currentUserId: string;
  notes: Note[];
  onNoteCreated: (note: Note) => void;
  onNoteUpdated: (note: Note) => void;
  onNoteDeleted: (id: string) => void;
}

const noteColors = [
  'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700',
  'bg-pink-100 dark:bg-pink-900/30 border-pink-300 dark:border-pink-700',
  'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700',
  'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700',
  'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700',
  'bg-orange-100 dark:bg-orange-900/30 border-orange-300 dark:border-orange-700',
];

const getUserInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export function StickyNotesWall({
  caseId,
  currentUserId,
  notes,
  onNoteCreated,
  onNoteUpdated,
  onNoteDeleted,
}: StickyNotesWallProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editContent, setEditContent] = useState('');

  const handleCreateNote = () => {
    if (!newNoteContent.trim()) {
      toast.error('El contenido de la nota es requerido');
      return;
    }

    const newNote: CreateNoteDto = {
      caseId,
      userId: currentUserId,
      content: newNoteContent.trim(),
    };

    onNoteCreated({
      id: '',
      ...newNote,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Note);

    setNewNoteContent('');
    setIsCreating(false);
  };

  const handleStartEdit = (note: Note) => {
    setEditingId(note.id);
    setEditContent(note.content);
  };

  const handleSaveEdit = (note: Note) => {
    if (!editContent.trim()) {
      toast.error('El contenido de la nota es requerido');
      return;
    }

    onNoteUpdated({
      ...note,
      content: editContent.trim(),
    });

    setEditingId(null);
    setEditContent('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 bg-yellow-400 rounded-sm transform rotate-3"></div>
          <h3 className="text-lg font-semibold">Notas Rápidas</h3>
          <span className="text-sm text-muted-foreground">({notes.length})</span>
        </div>
        {!isCreating && (
          <Button onClick={() => setIsCreating(true)} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Nueva Nota
          </Button>
        )}
      </div>

      <ScrollArea className="h-[600px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
          {isCreating && (
            <Card className="bg-yellow-100 border-yellow-300 border-2 p-4 shadow-lg transform rotate-1 hover:rotate-0 transition-transform">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-yellow-900">Nueva Nota</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => {
                      setIsCreating(false);
                      setNewNoteContent('');
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Escribe tu nota aquí..."
                  className="min-h-[120px] bg-transparent border-none resize-none focus-visible:ring-0 text-sm"
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsCreating(false);
                      setNewNoteContent('');
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button size="sm" onClick={handleCreateNote}>
                    <Check className="h-4 w-4 mr-2" />
                    Guardar
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {notes.map((note, index) => {
            const color = noteColors[index % noteColors.length];
            const rotation = (index % 3) - 1;
            const isEditing = editingId === note.id;
            const isOwn = note.userId === currentUserId;

            return (
              <Card
                key={note.id}
                className={`${color} border-2 p-4 shadow-lg transform rotate-${rotation} hover:rotate-0 transition-all hover:shadow-xl hover:scale-105 relative`}
                style={{
                  transform: `rotate(${rotation}deg)`,
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {note.user ? getUserInitials(note.user.name) : '??'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium">
                        {note.user?.name || 'Usuario'}
                      </span>
                    </div>
                    {isOwn && !isEditing && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleStartEdit(note)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive"
                          onClick={() => {
                            if (confirm('¿Eliminar esta nota?')) {
                              onNoteDeleted(note.id);
                            }
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <>
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-[120px] bg-transparent border-none resize-none focus-visible:ring-0 text-sm"
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                          Cancelar
                        </Button>
                        <Button size="sm" onClick={() => handleSaveEdit(note)}>
                          <Check className="h-4 w-4 mr-2" />
                          Guardar
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap min-h-[100px]">
                        {note.content}
                      </p>
                      <div className="text-xs text-muted-foreground border-t pt-2">
                        {format(new Date(note.createdAt), "d 'de' MMM, HH:mm", {
                          locale: es,
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* Pin visual en la parte superior */}
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                  <div className="w-3 h-3 bg-red-500 rounded-full shadow-md"></div>
                </div>
              </Card>
            );
          })}

          {notes.length === 0 && !isCreating && (
            <div className="col-span-full text-center py-12">
              <div className="h-16 w-16 bg-yellow-100 rounded-lg mx-auto mb-4 flex items-center justify-center transform rotate-6">
                <div className="h-12 w-12 bg-yellow-200 rounded"></div>
              </div>
              <p className="text-muted-foreground mb-4">
                No hay notas en este caso
              </p>
              <Button onClick={() => setIsCreating(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Crear Primera Nota
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
