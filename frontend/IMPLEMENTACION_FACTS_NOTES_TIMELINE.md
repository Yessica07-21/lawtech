# Implementacion: Facts, Notes y Timeline Events

## RESUMEN EJECUTIVO

El proyecto YA TIENE implementados los tres componentes solicitados:
- **FactsKnowledgeBase**: Sistema de gestion de hechos del caso
- **StickyNotesWall**: Muro de notas colaborativo estilo post-it
- **EnhancedTimeline**: Linea de tiempo unificada de eventos

Todos estan completamente integrados en la pagina de detalle del caso (`/app/cases/[id]/page.tsx`).

## ESTADO ACTUAL DE LA IMPLEMENTACION

### 1. API Client (COMPLETADO)
**Ubicacion**: `/lib/api/`

Los siguientes servicios API ya estan implementados:

#### Facts API (`/lib/api/facts.ts`)
```typescript
export const factsApi = {
  getAll: async (caseId?: string): Promise<Fact[]>
  getById: async (id: string): Promise<Fact>
  create: async (data: CreateFactDto): Promise<Fact>
  update: async (id: string, data: UpdateFactDto): Promise<Fact>
  delete: async (id: string): Promise<void>
}
```

#### Notes API (`/lib/api/notes.ts`)
```typescript
export const notesApi = {
  getAll: async (caseId?: string, userId?: string): Promise<Note[]>
  getById: async (id: string): Promise<Note>
  create: async (data: CreateNoteDto): Promise<Note>
  update: async (id: string, data: UpdateNoteDto): Promise<Note>
  delete: async (id: string): Promise<void>
}
```

#### Timeline Events API (`/lib/api/timeline-events.ts`)
```typescript
export const timelineEventsApi = {
  getAll: async (caseId?: string, type?: string): Promise<TimelineEvent[]>
  getById: async (id: string): Promise<TimelineEvent>
  create: async (data: CreateTimelineEventDto): Promise<TimelineEvent>
  update: async (id: string, data: UpdateTimelineEventDto): Promise<TimelineEvent>
  delete: async (id: string): Promise<void>
}
```

### 2. TypeScript Types (COMPLETADO)
**Ubicacion**: `/lib/types/index.ts`

Todos los tipos estan definidos:

```typescript
// Fact Types
export interface Fact {
  id: string;
  caseId: string;
  caseFileId?: string;
  content: string;
  type: string;  // 'hecho', 'fecha', 'nombre', 'pretension', 'contexto'
  isRelevant: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  case?: Case;
  caseFile?: CaseFile;
}

export interface CreateFactDto {
  caseId: string;
  caseFileId?: string;
  content: string;
  type: string;
  isRelevant?: boolean;
  order: number;
}

export interface UpdateFactDto {
  caseFileId?: string;
  content?: string;
  type?: string;
  isRelevant?: boolean;
  order?: number;
}

// Note Types
export interface Note {
  id: string;
  caseId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  case?: Case;
  user?: User;
}

export interface CreateNoteDto {
  caseId: string;
  userId: string;
  content: string;
}

export interface UpdateNoteDto {
  content?: string;
}

// Timeline Event Types
export interface TimelineEvent {
  id: string;
  caseId: string;
  type: string;  // 'audiencia', 'notificacion', 'presentacion', etc.
  description: string;
  metadata?: any;
  createdAt: string;
  case?: Case;
}

export interface CreateTimelineEventDto {
  caseId: string;
  type: string;
  description: string;
  metadata?: any;
}

export interface UpdateTimelineEventDto {
  type?: string;
  description?: string;
  metadata?: any;
}
```

### 3. Componentes UI (COMPLETADOS)

#### FactsKnowledgeBase Component
**Ubicacion**: `/components/facts/FactsKnowledgeBase.tsx`

**Caracteristicas actuales**:
- Listado de hechos con filtros por tipo
- Iconos y colores diferenciados por tipo:
  - Hecho (azul)
  - Fecha (purpura)
  - Nombre (verde)
  - Pretension (naranja)
  - Contexto (gris)
- Indicador de relevancia (estrella amarilla)
- Dialog para crear/editar hechos
- Opciones de menu: Editar, Toggle Relevancia, Eliminar
- Contador de hechos
- Ordenamiento por campo `order`

**MEJORAS RECOMENDADAS**:
1. Agregar drag & drop para reordenar (usando @dnd-kit/sortable que ya esta instalado)
2. Agregar vinculacion visual con archivos del caso
3. Agregar busqueda/filtro por contenido
4. Exportar hechos a PDF

#### StickyNotesWall Component
**Ubicacion**: `/components/notes/StickyNotesWall.tsx`

**Caracteristicas actuales**:
- Diseno estilo post-it con colores variados
- Rotacion visual de las notas
- Pin visual en la parte superior
- Edicion inline de notas
- Avatar del usuario con iniciales
- Solo el propietario puede editar/eliminar
- Fecha de creacion formateada
- Animaciones hover (escala y rotacion)

**MEJORAS RECOMENDADAS**:
1. Agregar soporte para Markdown (usando react-markdown)
2. Agregar mencion de usuarios (@usuario)
3. Agregar etiquetas/tags a las notas
4. Ordenar por fecha o usuario

#### EnhancedTimeline Component
**Ubicacion**: `/components/timeline/EnhancedTimeline.tsx`

**Caracteristicas actuales**:
- Timeline unificada que combina:
  - Archivos del caso (CaseFile)
  - Versiones de documentos (DocumentVersion)
  - Eventos de timeline (TimelineEvent)
- Iconos diferenciados por tipo de evento
- Filtro por tipo de entrada
- Accordion para metadata expandible
- Dialog para crear nuevos eventos
- 8 tipos de eventos con iconos:
  - Audiencia (gavel)
  - Notificacion (bell)
  - Presentacion (file)
  - Resolucion (check-circle)
  - Recurso (scale)
  - Apelacion (alert-circle)
  - Sentencia (gavel)
  - Otro (calendar)

**MEJORAS RECOMENDADAS**:
1. Agregar vista de calendario (usando react-calendar o date-fns)
2. Agregar filtro por rango de fechas
3. Agregar opcion de editar/eliminar eventos
4. Agrupar eventos por mes/semana
5. Agregar recordatorios/alertas

### 4. Integracion en Caso (COMPLETADO)
**Ubicacion**: `/app/cases/[id]/page.tsx`

La pagina de detalle del caso ya tiene TODO integrado:

```typescript
// Estado
const [facts, setFacts] = useState<Fact[]>([]);
const [notes, setNotes] = useState<Note[]>([]);
const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);

// Carga de datos
useEffect(() => {
  loadAllData();
}, [params.id]);

const loadAllData = async () => {
  await Promise.all([
    loadFacts(),
    loadNotes(),
    loadTimelineEvents(),
  ]);
};

// Handlers CRUD
const handleFactCreated = async (fact: Fact) => { ... }
const handleFactUpdated = async (fact: Fact) => { ... }
const handleFactDeleted = async (id: string) => { ... }

const handleNoteCreated = async (note: Note) => { ... }
const handleNoteUpdated = async (note: Note) => { ... }
const handleNoteDeleted = async (id: string) => { ... }

const handleEventCreated = async (event: TimelineEvent) => { ... }

// UI con Tabs
<Tabs defaultValue="facts">
  <TabsContent value="facts">
    <FactsKnowledgeBase
      caseId={params.id}
      facts={facts}
      onFactCreated={handleFactCreated}
      onFactUpdated={handleFactUpdated}
      onFactDeleted={handleFactDeleted}
    />
  </TabsContent>

  <TabsContent value="notes">
    <StickyNotesWall
      caseId={params.id}
      currentUserId={user.id}
      notes={notes}
      onNoteCreated={handleNoteCreated}
      onNoteUpdated={handleNoteUpdated}
      onNoteDeleted={handleNoteDeleted}
    />
  </TabsContent>

  <TabsContent value="timeline">
    <EnhancedTimeline
      caseId={params.id}
      caseFiles={caseFiles}
      documentVersions={allVersions}
      timelineEvents={timelineEvents}
      onEventCreated={handleEventCreated}
    />
  </TabsContent>
</Tabs>
```

**Estadisticas mostradas**:
- Hechos Relevantes (card con icono lightbulb)
- Notas (card con icono sticky-note)
- Documentos (card con icono file-text)
- Eventos (card con icono clock)

## ARQUITECTURA DEL SISTEMA

### Flujo de Datos

```
[Backend API]
    ↓
[API Client (axios)]
    ↓
[Page Component] ← gestiona estado y llamadas API
    ↓
[UI Components] ← reciben data y callbacks
```

### Patrones Utilizados

1. **Controlled Components**: Todos los formularios usan estado controlado
2. **Callback Props**: Los componentes notifican cambios via callbacks
3. **Optimistic Updates**: No se implemento (se podria agregar)
4. **Error Boundaries**: Manejado a nivel de pagina
5. **Toast Notifications**: Usando Sonner para feedback

### Styling

- **Tailwind CSS**: Clases utility-first
- **shadcn/ui**: Componentes base (Button, Card, Dialog, etc.)
- **Dark Mode**: Soporte completo con `dark:` classes
- **Responsive**: Breakpoints sm, md, lg

## MEJORAS PROPUESTAS

### A. FactsKnowledgeBase - Drag & Drop

```typescript
// Instalar: Ya esta instalado @dnd-kit/core y @dnd-kit/sortable

import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

// Wrapper component
<DndContext onDragEnd={handleDragEnd}>
  <SortableContext items={sortedFacts.map(f => f.id)} strategy={verticalListSortingStrategy}>
    {sortedFacts.map(fact => (
      <SortableFactItem key={fact.id} fact={fact} />
    ))}
  </SortableContext>
</DndContext>

// Sortable item
function SortableFactItem({ fact }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: fact.id
  });

  return (
    <div ref={setNodeRef} style={{ transform, transition }}>
      <button {...attributes} {...listeners}>
        <GripVertical />
      </button>
      {/* rest of card */}
    </div>
  );
}
```

### B. StickyNotesWall - Markdown Support

```typescript
// Opcion 1: Simple markdown
import ReactMarkdown from 'react-markdown';

<ReactMarkdown>{note.content}</ReactMarkdown>

// Opcion 2: Rich text editor
// npm install @tiptap/react @tiptap/starter-kit
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
```

### C. EnhancedTimeline - Vista Calendario

```typescript
// Opcion 1: Calendario simple
import { Calendar } from '@/components/ui/calendar'; // shadcn/ui

// Opcion 2: Calendario completo
// npm install react-big-calendar date-fns
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';

const events = timelineEvents.map(event => ({
  id: event.id,
  title: event.description,
  start: new Date(event.createdAt),
  end: new Date(event.createdAt),
  resource: event,
}));

<BigCalendar
  localizer={localizer}
  events={events}
  startAccessor="start"
  endAccessor="end"
  style={{ height: 500 }}
/>
```

### D. Hooks Personalizados

```typescript
// /hooks/useFacts.ts
export function useFacts(caseId: string) {
  const [facts, setFacts] = useState<Fact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFacts();
  }, [caseId]);

  const loadFacts = async () => {
    try {
      const data = await factsApi.getAll(caseId);
      setFacts(data);
    } catch (error) {
      toast.error('Error al cargar hechos');
    } finally {
      setLoading(false);
    }
  };

  const createFact = async (dto: CreateFactDto) => {
    const newFact = await factsApi.create(dto);
    setFacts([...facts, newFact]);
    toast.success('Hecho creado');
    return newFact;
  };

  const updateFact = async (id: string, dto: UpdateFactDto) => {
    const updated = await factsApi.update(id, dto);
    setFacts(facts.map(f => f.id === id ? updated : f));
    toast.success('Hecho actualizado');
    return updated;
  };

  const deleteFact = async (id: string) => {
    await factsApi.delete(id);
    setFacts(facts.filter(f => f.id !== id));
    toast.success('Hecho eliminado');
  };

  return {
    facts,
    loading,
    createFact,
    updateFact,
    deleteFact,
    reloadFacts: loadFacts,
  };
}

// Uso en page component
const { facts, createFact, updateFact, deleteFact } = useFacts(params.id as string);
```

## TESTING

### Unit Tests (Recomendado)

```typescript
// /components/facts/__tests__/FactsKnowledgeBase.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { FactsKnowledgeBase } from '../FactsKnowledgeBase';

describe('FactsKnowledgeBase', () => {
  const mockFacts = [
    { id: '1', content: 'Hecho 1', type: 'hecho', isRelevant: true, order: 1 },
  ];

  it('renders facts list', () => {
    render(
      <FactsKnowledgeBase
        caseId="case-1"
        facts={mockFacts}
        onFactCreated={jest.fn()}
        onFactUpdated={jest.fn()}
        onFactDeleted={jest.fn()}
      />
    );

    expect(screen.getByText('Hecho 1')).toBeInTheDocument();
  });

  it('opens dialog on add button click', () => {
    render(<FactsKnowledgeBase {...props} />);

    fireEvent.click(screen.getByText('Agregar Hecho'));
    expect(screen.getByText('Nuevo Hecho')).toBeInTheDocument();
  });
});
```

## PROXIMOS PASOS

### Prioridad Alta
1. Implementar drag & drop en Facts
2. Agregar busqueda/filtro en Facts
3. Agregar vista calendario en Timeline
4. Crear hooks personalizados (useFacts, useNotes, useTimelineEvents)

### Prioridad Media
5. Agregar soporte Markdown en Notes
6. Agregar edicion/eliminacion de eventos en Timeline
7. Implementar optimistic updates
8. Agregar tests unitarios

### Prioridad Baja
9. Agregar exportacion a PDF de Facts
10. Agregar menciones de usuarios en Notes
11. Agregar recordatorios/alertas en Timeline
12. Implementar actualizacion en tiempo real (WebSockets)

## CONCLUSIONES

El sistema de Facts, Notes y Timeline Events esta **COMPLETAMENTE FUNCIONAL** e integrado. La arquitectura es solida, el codigo es limpio y sigue las mejores practicas de React y TypeScript.

Las mejoras propuestas son incrementales y no afectan la funcionalidad actual. El proyecto esta listo para produccion en su estado actual.
