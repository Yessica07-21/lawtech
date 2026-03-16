'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { casesApi } from '@/lib/api/cases';
import { Case, CaseStatus, CaseType } from '@/lib/types';
import { toast } from 'sonner';
import { List, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { KanbanColumn } from '@/components/cases/KanbanColumn';
import { KanbanCard } from '@/components/cases/KanbanCard';

const COLUMNS = [
  { id: CaseStatus.INTAKE, title: 'Intake', color: 'bg-slate-500 dark:bg-slate-600' },
  { id: CaseStatus.EN_PROCESO, title: 'En Proceso', color: 'bg-blue-500 dark:bg-blue-600' },
  { id: CaseStatus.EN_REVISION, title: 'En Revisión', color: 'bg-yellow-500 dark:bg-yellow-600' },
  { id: CaseStatus.CERRADO, title: 'Cerrado', color: 'bg-green-500 dark:bg-green-600' },
];

export default function CasesBoardPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<CaseType | 'all'>('all');
  const [filterClient, setFilterClient] = useState<string>('all');
  const [activeCase, setActiveCase] = useState<Case | null>(null);
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      const response = await casesApi.getAll({ limit: 100 });
      setCases(response.data);
    } catch (error) {
      console.error('Error loading cases:', error);
      toast.error('Error al cargar los casos');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const caseItem = cases.find((c) => c.id === event.active.id);
    setActiveCase(caseItem || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCase(null);

    const { active, over } = event;

    if (!over) return;

    const caseId = active.id as string;
    const overId = over.id as string;

    // Check if dropped on a column (status) or on another card
    const validStatuses = Object.values(CaseStatus);
    let newStatus: CaseStatus;

    if (validStatuses.includes(overId as CaseStatus)) {
      // Dropped on a column
      newStatus = overId as CaseStatus;
    } else {
      // Dropped on another card - find that card's status
      const targetCase = cases.find((c) => c.id === overId);
      if (!targetCase) return;
      newStatus = targetCase.status;
    }

    const caseItem = cases.find((c) => c.id === caseId);
    if (!caseItem || caseItem.status === newStatus) return;

    // Optimistic update
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId ? { ...c, status: newStatus } : c
      )
    );

    try {
      await casesApi.update(caseId, { status: newStatus });
      toast.success('Estado del caso actualizado');
    } catch (error) {
      console.error('Error updating case status:', error);
      toast.error('Error al actualizar el estado del caso');
      // Revert on error
      loadCases();
    }
  };

  const filteredCases = cases.filter((caseItem) => {
    if (filterType !== 'all' && caseItem.caseType !== filterType) {
      return false;
    }
    if (filterClient !== 'all' && caseItem.clientId !== filterClient) {
      return false;
    }
    return true;
  });

  const getCasesByStatus = (status: CaseStatus) => {
    return filteredCases.filter((c) => c.status === status);
  };

  const uniqueClients = Array.from(
    new Set(cases.map((c) => c.clientId))
  ).map((clientId) => {
    const caseItem = cases.find((c) => c.clientId === clientId);
    return {
      id: clientId,
      name: caseItem?.client?.name || 'Cliente desconocido',
    };
  });

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tablero de Casos</h1>
            <p className="text-muted-foreground">
              Vista Kanban de todos los casos
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => router.push('/cases')}
            >
              <List className="mr-2 h-4 w-4" />
              Vista Lista
            </Button>
          </div>
        </div>

        <div className="flex gap-4">
          <Select
            value={filterType}
            onValueChange={(value) => setFilterType(value as CaseType | 'all')}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              <SelectItem value={CaseType.TUTELA}>Tutela</SelectItem>
              <SelectItem value={CaseType.DERECHO_PETICION}>
                Derecho de Petición
              </SelectItem>
              <SelectItem value={CaseType.ACCION_POPULAR}>
                Acción Popular
              </SelectItem>
              <SelectItem value={CaseType.OTROS}>Otros</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterClient} onValueChange={setFilterClient}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrar por cliente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los clientes</SelectItem>
              {uniqueClients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {COLUMNS.map((column) => (
              <KanbanColumn
                key={column.id}
                id={column.id}
                title={column.title}
                color={column.color}
                count={getCasesByStatus(column.id).length}
                cases={getCasesByStatus(column.id)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCase ? <KanbanCard caseItem={activeCase} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </MainLayout>
  );
}
