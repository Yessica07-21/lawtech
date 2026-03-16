'use client';

import { useState } from 'react';
import { Fact, CreateFactDto, UpdateFactDto } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Plus, MoreVertical, Edit, Trash2, Star, StarOff, FileText, Calendar, User, Target, Info } from 'lucide-react';
import { toast } from 'sonner';

interface FactsKnowledgeBaseProps {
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
  pretension: { icon: Target, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700', label: 'Pretensión' },
  contexto: { icon: Info, color: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-300 dark:border-gray-600', label: 'Contexto' },
};

export function FactsKnowledgeBase({
  caseId,
  facts,
  onFactCreated,
  onFactUpdated,
  onFactDeleted,
}: FactsKnowledgeBaseProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFact, setEditingFact] = useState<Fact | null>(null);
  const [formData, setFormData] = useState({
    content: '',
    type: 'hecho',
    isRelevant: true,
  });
  const [selectedType, setSelectedType] = useState<string | 'all'>('all');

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
      onFactCreated({ id: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), caseId, order: facts.length + 1, ...formData } as Fact);
    }

    handleCloseDialog();
  };

  const filteredFacts = selectedType === 'all'
    ? facts
    : facts.filter(f => f.type === selectedType);

  const sortedFacts = [...filteredFacts].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Base de Conocimiento</h3>
          <Badge variant="secondary">{facts.length} hechos</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-[180px]">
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
          <Button onClick={() => handleOpenDialog()} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Agregar Hecho
          </Button>
        </div>
      </div>

      <ScrollArea className="h-[600px] pr-4">
        {sortedFacts.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">
              No hay hechos registrados para este caso
            </p>
            <Button onClick={() => handleOpenDialog()} variant="outline" className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primer Hecho
            </Button>
          </div>
        ) : (
          <div className="grid gap-3">
            {sortedFacts.map((fact, index) => {
              const config = factTypeConfig[fact.type as keyof typeof factTypeConfig] || factTypeConfig.hecho;
              const Icon = config.icon;

              return (
                <Card
                  key={fact.id}
                  className={`border-l-4 transition-all hover:shadow-md ${config.color} ${
                    !fact.isRelevant ? 'opacity-50' : ''
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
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
                            <DropdownMenuItem onClick={() => handleOpenDialog(fact)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                onFactUpdated({ ...fact, isRelevant: !fact.isRelevant });
                              }}
                            >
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
                                if (confirm('¿Está seguro de eliminar este hecho?')) {
                                  onFactDeleted(fact.id);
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
                    <p className="text-sm whitespace-pre-wrap">{fact.content}</p>
                    {fact.caseFile && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          📎 Archivo relacionado: {fact.caseFile.originalName}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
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
                ? 'Modifique la información del hecho'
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
                  <SelectItem value="pretension">Pretensión</SelectItem>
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
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isRelevant"
                checked={formData.isRelevant}
                onChange={(e) => setFormData({ ...formData, isRelevant: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="isRelevant" className="cursor-pointer">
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
