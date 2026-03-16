'use client';

import { useState, useEffect } from 'react';
import { Fact, CreateFactDto, UpdateFactDto } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, MoreVertical, Edit, Trash2, Star, StarOff, FileText, Calendar, User, Target, Info, GripVertical, Search, Download } from 'lucide-react';
import { toast } from 'sonner';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface FactsKnowledgeBaseEnhancedProps {
  caseId: string;
  facts: Fact[];
  onFactCreated: (fact: Fact) => void;
  onFactUpdated: (fact: Fact) => void;
  onFactDeleted: (id: string) => void;
}

const factTypeConfig = {
  hecho: { icon: FileText, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700', label: 'Hecho' },
  fecha: { icon: Calendar, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700', label: 'Fecha' },
  nombre: { icon: User, color: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-300 dark:border-green-700', label: 'Nombre' },
  pretension: { icon: Target, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700', label: 'Pretension' },
  contexto: { icon: Info, color: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-300 dark:border-gray-600', label: 'Contexto' },
};

interface SortableFactItemProps {
  fact: Fact;
  index: number;
  searchTerm: string;
  onEdit: (fact: Fact) => void;
  onToggleRelevant: (fact: Fact) => void;
  onDelete: (id: string) => void;
}

function SortableFactItem({ fact, index, searchTerm, onEdit, onToggleRelevant, onDelete }: SortableFactItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: fact.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const config = factTypeConfig[fact.type as keyof typeof factTypeConfig] || factTypeConfig.hecho;
  const Icon = config.icon;

  // Highlight search term
  const highlightText = (text: string, search: string) => {
    if (!search) return text;
    const parts = text.split(new RegExp(`(${search})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === search.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200 dark:bg-yellow-800">{part}</mark>
      ) : (
        part
      )
    );
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`border-l-4 transition-all hover:shadow-md ${config.color} ${
        !fact.isRelevant ? 'opacity-50' : ''
      }`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            <button
              className="cursor-grab active:cursor-grabbing touch-none hover:bg-gray-200 dark:hover:bg-gray-700 rounded p-1"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            <Icon className="h-4 w-4" />
            <Badge variant="outline" className="capitalize">
              {config.label}
            </Badge>
            <span className="text-xs text-muted-foreground">#{index + 1}</span>
          </div>
          <div className="flex items-center gap-2">
            {fact.isRelevant && (
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(fact)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleRelevant(fact)}>
                  {fact.isRelevant ? (
                    <>
                      <StarOff className="mr-2 h-4 w-4" />
                      Marcar como no relevante
                    </>
                  ) : (
                    <>
                      <Star className="mr-2 h-4 w-4" />
                      Marcar como relevante
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (confirm('Esta seguro de eliminar este hecho?')) {
                      onDelete(fact.id);
                    }
                  }}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm whitespace-pre-wrap">
          {highlightText(fact.content, searchTerm)}
        </p>
        {fact.caseFile && (
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <FileText className="h-3 w-3" />
              Archivo relacionado: {fact.caseFile.originalName}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function FactsKnowledgeBaseEnhanced({
  caseId,
  facts,
  onFactCreated,
  onFactUpdated,
  onFactDeleted,
}: FactsKnowledgeBaseEnhancedProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFact, setEditingFact] = useState<Fact | null>(null);
  const [formData, setFormData] = useState({
    content: '',
    type: 'hecho',
    isRelevant: true,
  });
  const [selectedType, setSelectedType] = useState<string | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [localFacts, setLocalFacts] = useState<Fact[]>(facts);

  // Update local facts when props change
  useEffect(() => {
    setLocalFacts(facts);
  }, [facts]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleOpenDialog = (fact?: Fact) => {
    if (fact) {
      setEditingFact(fact);
      setFormData({
        content: fact.content,
        type: fact.type,
        isRelevant: fact.isRelevant,
      });
    } else {
      setEditingFact(null);
      setFormData({
        content: '',
        type: 'hecho',
        isRelevant: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingFact(null);
  };

  const handleSubmit = async () => {
    if (!formData.content.trim()) {
      toast.error('El contenido del hecho es requerido');
      return;
    }

    const newFact: CreateFactDto | UpdateFactDto = {
      ...formData,
      ...(editingFact ? {} : { caseId, order: facts.length + 1 }),
    };

    if (editingFact) {
      onFactUpdated({ ...editingFact, ...newFact } as Fact);
    } else {
      onFactCreated({
        id: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        caseId,
        order: facts.length + 1,
        ...formData
      } as Fact);
    }

    handleCloseDialog();
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setLocalFacts((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        const newArray = arrayMove(items, oldIndex, newIndex);

        // Update order for all affected facts
        newArray.forEach((fact, index) => {
          if (fact.order !== index + 1) {
            onFactUpdated({ ...fact, order: index + 1 });
          }
        });

        return newArray;
      });

      toast.success('Orden actualizado');
    }
  };

  const handleExportFacts = () => {
    const content = sortedFacts
      .map((fact, index) => `${index + 1}. [${fact.type.toUpperCase()}] ${fact.content}`)
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hechos-caso-${caseId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Hechos exportados');
  };

  const filteredFacts = localFacts.filter(fact => {
    const matchesType = selectedType === 'all' || fact.type === selectedType;
    const matchesSearch = searchTerm === '' ||
      fact.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const sortedFacts = [...filteredFacts].sort((a, b) => a.order - b.order);

  const relevantCount = facts.filter(f => f.isRelevant).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Base de Conocimiento</h3>
            <Badge variant="secondary">{facts.length} hechos</Badge>
            <Badge variant="outline" className="text-yellow-600 dark:text-yellow-400">
              <Star className="h-3 w-3 mr-1 fill-current" />
              {relevantCount} relevantes
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleExportFacts} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Exportar</span>
            </Button>
            <Button onClick={() => handleOpenDialog()} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Agregar Hecho</span>
              <span className="sm:hidden">Agregar</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar en hechos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              <SelectItem value="hecho">Hechos</SelectItem>
              <SelectItem value="fecha">Fechas</SelectItem>
              <SelectItem value="nombre">Nombres</SelectItem>
              <SelectItem value="pretension">Pretensiones</SelectItem>
              <SelectItem value="contexto">Contexto</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <ScrollArea className="h-[600px] pr-4">
        {sortedFacts.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">
              {searchTerm || selectedType !== 'all'
                ? 'No se encontraron hechos con los filtros aplicados'
                : 'No hay hechos registrados para este caso'}
            </p>
            <Button onClick={() => handleOpenDialog()} variant="outline" className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primer Hecho
            </Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sortedFacts.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid gap-3">
                {sortedFacts.map((fact, index) => (
                  <SortableFactItem
                    key={fact.id}
                    fact={fact}
                    index={index}
                    searchTerm={searchTerm}
                    onEdit={handleOpenDialog}
                    onToggleRelevant={(fact) => onFactUpdated({ ...fact, isRelevant: !fact.isRelevant })}
                    onDelete={onFactDeleted}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </ScrollArea>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-h-screen sm:max-w-[600px] sm:max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>
              {editingFact ? 'Editar Hecho' : 'Nuevo Hecho'}
            </DialogTitle>
            <DialogDescription>
              {editingFact
                ? 'Modifique la informacion del hecho'
                : 'Agregue un nuevo hecho a la base de conocimiento del caso'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Hecho</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hecho">Hecho</SelectItem>
                  <SelectItem value="fecha">Fecha</SelectItem>
                  <SelectItem value="nombre">Nombre</SelectItem>
                  <SelectItem value="pretension">Pretension</SelectItem>
                  <SelectItem value="contexto">Contexto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Contenido</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Describa el hecho..."
                rows={6}
                className="resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isRelevant"
                checked={formData.isRelevant}
                onChange={(e) => setFormData({ ...formData, isRelevant: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isRelevant" className="cursor-pointer flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-400" />
                Marcar como relevante
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>
              {editingFact ? 'Actualizar' : 'Crear'} Hecho
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
