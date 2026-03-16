'use client';

import { useState, useEffect } from 'react';
import { Tag, CaseTag } from '@/lib/types';
import { TagBadge } from './TagBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Tag as TagIcon, Search } from 'lucide-react';
import { tagsApi } from '@/lib/api/tags';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const TAG_COLORS = [
  { name: 'Azul', value: '#3b82f6' },
  { name: 'Verde', value: '#10b981' },
  { name: 'Rojo', value: '#ef4444' },
  { name: 'Amarillo', value: '#f59e0b' },
  { name: 'Púrpura', value: '#8b5cf6' },
  { name: 'Rosa', value: '#ec4899' },
  { name: 'Índigo', value: '#6366f1' },
  { name: 'Turquesa', value: '#06b6d4' },
  { name: 'Naranja', value: '#f97316' },
  { name: 'Lima', value: '#84cc16' },
  { name: 'Gris', value: '#6b7280' },
  { name: 'Esmeralda', value: '#059669' },
];

interface TagManagerProps {
  caseId: string;
  caseTags: CaseTag[];
  onTagsChanged: () => void;
}

export function TagManager({ caseId, caseTags, onTagsChanged }: TagManagerProps) {
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0].value);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAllTags();
  }, []);

  const loadAllTags = async () => {
    try {
      const tags = await tagsApi.getAll();
      setAllTags(tags.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) {
      toast.error('El nombre del tag es requerido');
      return;
    }

    // Check if tag name already exists
    if (allTags.some(t => t.name.toLowerCase() === newTagName.toLowerCase())) {
      toast.error('Ya existe un tag con ese nombre');
      return;
    }

    setLoading(true);
    try {
      await tagsApi.create({
        name: newTagName.trim(),
        color: selectedColor,
      });
      toast.success('Tag creado exitosamente');
      setNewTagName('');
      setSelectedColor(TAG_COLORS[0].value);
      setIsCreateDialogOpen(false);
      await loadAllTags();
    } catch (error: any) {
      toast.error(error.message || 'Error al crear tag');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = async (tagId: string) => {
    try {
      await tagsApi.addTagToCase(caseId, tagId);
      toast.success('Tag agregado al caso');
      onTagsChanged();
      setIsPopoverOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Error al agregar tag');
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    try {
      await tagsApi.removeTagFromCase(caseId, tagId);
      toast.success('Tag eliminado del caso');
      onTagsChanged();
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar tag');
    }
  };

  const filteredTags = allTags.filter(tag => {
    const matchesSearch = tag.name.toLowerCase().includes(searchQuery.toLowerCase());
    const notAlreadyAdded = !caseTags.some(ct => ct.tagId === tag.id);
    return matchesSearch && notAlreadyAdded;
  });

  const sortedCaseTags = [...caseTags].sort((a, b) => {
    const nameA = a.tag?.name || '';
    const nameB = b.tag?.name || '';
    return nameA.localeCompare(nameB);
  });

  return (
    <div className="flex flex-wrap items-center gap-2">
      {sortedCaseTags.map((caseTag) => (
        caseTag.tag && (
          <TagBadge
            key={caseTag.id}
            tag={caseTag.tag}
            removable
            onRemove={() => handleRemoveTag(caseTag.tagId)}
          />
        )
      ))}

      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-7">
            <Plus className="h-3 w-3 mr-1" />
            Agregar Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Seleccionar Tag</h4>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <ScrollArea className="h-[200px]">
              {filteredTags.length > 0 ? (
                <div className="space-y-2">
                  {filteredTags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => handleAddTag(tag.id)}
                      className="w-full flex items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors text-left"
                    >
                      <TagBadge tag={tag} size="small" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {searchQuery ? 'No se encontraron tags' : 'Todos los tags ya están agregados'}
                </p>
              )}
            </ScrollArea>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setIsPopoverOpen(false);
                setIsCreateDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Crear Nuevo Tag
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Create Tag Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="w-full max-h-screen sm:max-w-[500px] sm:max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Tag</DialogTitle>
            <DialogDescription>
              Los tags ayudan a organizar y filtrar casos
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tagName">Nombre del Tag</Label>
              <Input
                id="tagName"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Ej: Urgente, Cliente VIP, etc."
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label>Color</Label>
              <div className="grid grid-cols-6 gap-2">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setSelectedColor(color.value)}
                    className={cn(
                      'h-10 w-10 rounded-md border-2 transition-all hover:scale-110',
                      selectedColor === color.value
                        ? 'border-foreground ring-2 ring-offset-2 ring-foreground'
                        : 'border-transparent'
                    )}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Color seleccionado: {TAG_COLORS.find(c => c.value === selectedColor)?.name}
              </p>
            </div>

            {newTagName && (
              <div className="space-y-2">
                <Label>Vista Previa</Label>
                <div className="p-3 border rounded-md bg-muted/50">
                  <TagBadge
                    tag={{
                      id: 'preview',
                      name: newTagName,
                      color: selectedColor,
                      createdAt: '',
                      updatedAt: '',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setNewTagName('');
                setSelectedColor(TAG_COLORS[0].value);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateTag} disabled={loading || !newTagName.trim()}>
              {loading ? 'Creando...' : 'Crear Tag'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
