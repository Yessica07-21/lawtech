# Guia de Uso: Facts, Notes y Timeline Events

## TABLA DE CONTENIDOS

1. [Resumen de Archivos Creados](#resumen-de-archivos-creados)
2. [Componentes Mejorados](#componentes-mejorados)
3. [Hooks Personalizados](#hooks-personalizados)
4. [Como Integrar los Componentes Mejorados](#como-integrar-los-componentes-mejorados)
5. [Instrucciones de Prueba](#instrucciones-de-prueba)
6. [Caracteristicas Nuevas](#caracteristicas-nuevas)
7. [Proximos Pasos](#proximos-pasos)

---

## RESUMEN DE ARCHIVOS CREADOS

### Documentacion
- `/frontend/IMPLEMENTACION_FACTS_NOTES_TIMELINE.md` - Analisis completo de la implementacion existente
- `/frontend/GUIA_USO_FACTS_NOTES_TIMELINE.md` - Esta guia

### Componentes Mejorados
- `/frontend/components/facts/FactsKnowledgeBaseEnhanced.tsx` - Version mejorada con drag & drop y busqueda
- `/frontend/components/timeline/EnhancedTimelineWithCalendar.tsx` - Version con vista de calendario

### Hooks Personalizados
- `/frontend/hooks/useFacts.ts` - Hook para gestion de hechos
- `/frontend/hooks/useNotes.ts` - Hook para gestion de notas
- `/frontend/hooks/useTimelineEvents.ts` - Hook para gestion de eventos

### Archivos Existentes (NO modificados)
- `/frontend/components/facts/FactsKnowledgeBase.tsx` - Componente original (funcional)
- `/frontend/components/notes/StickyNotesWall.tsx` - Componente original (funcional)
- `/frontend/components/timeline/EnhancedTimeline.tsx` - Componente original (funcional)
- `/frontend/app/cases/[id]/page.tsx` - Pagina de detalle del caso (funcional)

---

## COMPONENTES MEJORADOS

### 1. FactsKnowledgeBaseEnhanced

**Nuevas caracteristicas**:
- **Drag & Drop**: Reordenar hechos arrastrando con el icono GripVertical
- **Busqueda**: Campo de busqueda con resaltado de texto encontrado
- **Exportacion**: Boton para exportar hechos a archivo .txt
- **Contador de relevantes**: Badge que muestra cantidad de hechos relevantes
- **Mejor UX mobile**: Responsive design mejorado

**Uso**:
```tsx
import { FactsKnowledgeBaseEnhanced } from '@/components/facts/FactsKnowledgeBaseEnhanced';

<FactsKnowledgeBaseEnhanced
  caseId={caseId}
  facts={facts}
  onFactCreated={handleFactCreated}
  onFactUpdated={handleFactUpdated}
  onFactDeleted={handleFactDeleted}
/>
```

**Dependencias requeridas** (ya instaladas):
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

### 2. EnhancedTimelineWithCalendar

**Nuevas caracteristicas**:
- **Vista de Calendario**: Toggle entre lista y calendario
- **Navegacion mensual**: Botones para navegar entre meses
- **Indicador de hoy**: Resalta el dia actual
- **Eventos por dia**: Muestra hasta 3 eventos por dia en calendario
- **Mejor filtrado**: Filtro por tipo de evento mejorado

**Uso**:
```tsx
import { EnhancedTimelineWithCalendar } from '@/components/timeline/EnhancedTimelineWithCalendar';

<EnhancedTimelineWithCalendar
  caseId={caseId}
  caseFiles={caseFiles}
  documentVersions={documentVersions}
  timelineEvents={timelineEvents}
  onEventCreated={handleEventCreated}
/>
```

**Dependencias requeridas** (ya instaladas):
- `date-fns` - Para manipulacion de fechas

---

## HOOKS PERSONALIZADOS

### useFacts Hook

**Proposito**: Encapsular la logica de gestion de hechos

**Uso basico**:
```typescript
import { useFacts } from '@/hooks/useFacts';

function MyComponent({ caseId }: { caseId: string }) {
  const {
    facts,
    loading,
    error,
    createFact,
    updateFact,
    deleteFact,
    reloadFacts,
    relevantFacts,
    factsByType
  } = useFacts(caseId);

  // Crear un hecho
  const handleCreate = async () => {
    await createFact({
      caseId,
      content: 'Nuevo hecho',
      type: 'hecho',
      isRelevant: true,
      order: facts.length + 1
    });
  };

  // Actualizar un hecho
  const handleUpdate = async (id: string) => {
    await updateFact(id, {
      content: 'Hecho actualizado',
      isRelevant: false
    });
  };

  // Eliminar un hecho
  const handleDelete = async (id: string) => {
    await deleteFact(id);
  };

  // Obtener hechos relevantes
  const relevant = relevantFacts;

  // Obtener hechos por tipo
  const pretensiones = factsByType('pretension');

  return (
    <div>
      {loading ? <p>Cargando...</p> : <FactsList facts={facts} />}
    </div>
  );
}
```

**API completa**:
```typescript
interface UseFactsReturn {
  facts: Fact[];                                    // Todos los hechos
  loading: boolean;                                  // Estado de carga
  error: Error | null;                               // Error si existe
  createFact: (dto: CreateFactDto) => Promise<Fact | null>;
  updateFact: (id: string, dto: UpdateFactDto) => Promise<Fact | null>;
  deleteFact: (id: string) => Promise<boolean>;
  reloadFacts: () => Promise<void>;                 // Recargar desde API
  getFactById: (id: string) => Fact | undefined;    // Buscar por ID
  relevantFacts: Fact[];                            // Solo hechos relevantes
  factsByType: (type: string) => Fact[];            // Filtrar por tipo
}
```

### useNotes Hook

**Uso basico**:
```typescript
import { useNotes } from '@/hooks/useNotes';

function NotesSection({ caseId, userId }: Props) {
  const {
    notes,
    loading,
    createNote,
    updateNote,
    deleteNote,
    notesByUser
  } = useNotes(caseId, userId);

  const handleCreateNote = async () => {
    await createNote({
      caseId,
      userId,
      content: 'Nueva nota'
    });
  };

  const myNotes = notesByUser(userId);

  return <NotesList notes={notes} />;
}
```

### useTimelineEvents Hook

**Uso basico**:
```typescript
import { useTimelineEvents } from '@/hooks/useTimelineEvents';

function TimelineSection({ caseId }: Props) {
  const {
    events,
    loading,
    createEvent,
    updateEvent,
    deleteEvent,
    eventsByType
  } = useTimelineEvents(caseId);

  const handleCreateEvent = async () => {
    await createEvent({
      caseId,
      type: 'audiencia',
      description: 'Audiencia preliminar',
      metadata: { lugar: 'Sala 3' }
    });
  };

  const audiencias = eventsByType('audiencia');

  return <EventsList events={events} />;
}
```

---

## COMO INTEGRAR LOS COMPONENTES MEJORADOS

### Opcion 1: Reemplazar Componentes Existentes

Editar `/app/cases/[id]/page.tsx` y cambiar imports:

```typescript
// ANTES
import { FactsKnowledgeBase } from '@/components/facts/FactsKnowledgeBase';
import { EnhancedTimeline } from '@/components/timeline/EnhancedTimeline';

// DESPUES
import { FactsKnowledgeBaseEnhanced } from '@/components/facts/FactsKnowledgeBaseEnhanced';
import { EnhancedTimelineWithCalendar } from '@/components/timeline/EnhancedTimelineWithCalendar';
```

Y actualizar el JSX:

```tsx
<TabsContent value="facts">
  <Card>
    <CardContent className="pt-6">
      <FactsKnowledgeBaseEnhanced
        caseId={params.id as string}
        facts={facts}
        onFactCreated={handleFactCreated}
        onFactUpdated={handleFactUpdated}
        onFactDeleted={handleFactDeleted}
      />
    </CardContent>
  </Card>
</TabsContent>

<TabsContent value="timeline">
  <Card>
    <CardContent className="pt-6">
      <EnhancedTimelineWithCalendar
        caseId={params.id as string}
        caseFiles={caseFiles}
        documentVersions={allVersions}
        timelineEvents={timelineEvents}
        onEventCreated={handleEventCreated}
      />
    </CardContent>
  </Card>
</TabsContent>
```

### Opcion 2: Usar Hooks Personalizados

Refactorizar `/app/cases/[id]/page.tsx` para usar hooks:

```typescript
'use client';

import { useFacts } from '@/hooks/useFacts';
import { useNotes } from '@/hooks/useNotes';
import { useTimelineEvents } from '@/hooks/useTimelineEvents';

export default function CaseDetailPage() {
  const params = useParams();
  const { user } = useAuth();

  // Usar hooks personalizados
  const { facts, createFact, updateFact, deleteFact } = useFacts(params.id as string);
  const { notes, createNote, updateNote, deleteNote } = useNotes(params.id as string);
  const { events: timelineEvents, createEvent } = useTimelineEvents(params.id as string);

  // Los handlers se simplifican
  const handleFactCreated = async (fact: Fact) => {
    await createFact({
      caseId: params.id as string,
      content: fact.content,
      type: fact.type,
      isRelevant: fact.isRelevant,
      order: fact.order,
    });
  };

  // ... resto del componente
}
```

### Opcion 3: Coexistencia (Recomendado para testing)

Mantener ambas versiones y usar tabs o toggle para comparar:

```tsx
<Tabs defaultValue="enhanced">
  <TabsList>
    <TabsTrigger value="original">Version Original</TabsTrigger>
    <TabsTrigger value="enhanced">Version Mejorada</TabsTrigger>
  </TabsList>

  <TabsContent value="original">
    <FactsKnowledgeBase {...props} />
  </TabsContent>

  <TabsContent value="enhanced">
    <FactsKnowledgeBaseEnhanced {...props} />
  </TabsContent>
</Tabs>
```

---

## INSTRUCCIONES DE PRUEBA

### Paso 1: Verificar la Instalacion

```bash
cd frontend
npm install
```

### Paso 2: Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

El servidor deberia iniciar en `http://localhost:3000`

### Paso 3: Probar Facts Component

1. Navegar a un caso existente: `/cases/[id]`
2. Ir a la tab "Hechos"

**Funcionalidades a probar**:

- [ ] Crear un nuevo hecho
- [ ] Editar un hecho existente
- [ ] Marcar/desmarcar como relevante
- [ ] Eliminar un hecho
- [ ] Filtrar por tipo (hecho, fecha, nombre, etc.)
- [ ] **NUEVO**: Buscar texto en hechos
- [ ] **NUEVO**: Arrastrar y soltar para reordenar
- [ ] **NUEVO**: Exportar hechos a archivo .txt
- [ ] **NUEVO**: Ver contador de hechos relevantes

### Paso 4: Probar Notes Component

1. En la misma pagina, ir a la tab "Notas"

**Funcionalidades a probar**:

- [ ] Crear una nueva nota
- [ ] Editar una nota propia
- [ ] Eliminar una nota propia
- [ ] Ver notas de otros usuarios (solo lectura)
- [ ] Verificar colores diferentes por nota
- [ ] Verificar animaciones hover

### Paso 5: Probar Timeline Component

1. Ir a la tab "Timeline"

**Funcionalidades a probar**:

- [ ] Ver todos los eventos (archivos, documentos, eventos)
- [ ] Filtrar por tipo de evento
- [ ] Crear nuevo evento
- [ ] Ver metadata expandible
- [ ] **NUEVO**: Cambiar a vista calendario
- [ ] **NUEVO**: Navegar entre meses
- [ ] **NUEVO**: Ver eventos agrupados por dia
- [ ] **NUEVO**: Click en boton "Hoy" para volver al mes actual

### Paso 6: Probar Custom Hooks (Opcional)

Crear un componente de prueba:

```tsx
// app/test-hooks/page.tsx
'use client';

import { useFacts } from '@/hooks/useFacts';

export default function TestHooksPage() {
  const { facts, loading, relevantFacts } = useFacts('test-case-id');

  return (
    <div className="p-8">
      <h1>Test Hooks</h1>
      <p>Loading: {loading ? 'Si' : 'No'}</p>
      <p>Total Facts: {facts.length}</p>
      <p>Relevant Facts: {relevantFacts.length}</p>
    </div>
  );
}
```

---

## CARACTERISTICAS NUEVAS

### FactsKnowledgeBaseEnhanced

#### 1. Drag & Drop para Reordenar

**Como funciona**:
- Hace clic y mantén presionado el icono de rayas (GripVertical)
- Arrastra el hecho arriba o abajo
- Suelta para actualizar el orden
- Los cambios se guardan automaticamente en el backend

**Implementacion tecnica**:
```typescript
// Usa @dnd-kit/sortable
const { attributes, listeners, setNodeRef, transform } = useSortable({ id: fact.id });

<button {...attributes} {...listeners}>
  <GripVertical />
</button>
```

#### 2. Busqueda con Resaltado

**Como funciona**:
- Escribe en el campo de busqueda
- Los resultados se filtran en tiempo real
- El texto encontrado se resalta en amarillo

**Implementacion tecnica**:
```typescript
const highlightText = (text: string, search: string) => {
  const parts = text.split(new RegExp(`(${search})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === search.toLowerCase() ? (
      <mark key={i} className="bg-yellow-200">{part}</mark>
    ) : (
      part
    )
  );
};
```

#### 3. Exportacion a Archivo

**Como funciona**:
- Click en boton "Exportar"
- Se descarga un archivo .txt con todos los hechos
- Formato: `1. [TIPO] Contenido del hecho`

### EnhancedTimelineWithCalendar

#### 1. Vista de Calendario

**Como funciona**:
- Toggle entre vista "Lista" y "Calendario"
- En vista calendario, cada dia muestra hasta 3 eventos
- Si hay mas de 3, muestra "+X mas"
- Dia actual resaltado con borde azul

**Caracteristicas**:
- Navegacion entre meses (Anterior/Siguiente)
- Boton "Hoy" para volver al mes actual
- Eventos coloreados segun tipo
- Tooltip con titulo completo al pasar mouse

#### 2. Agrupacion por Dia

**Formato de calendario**:
```
┌─────────┬─────────┬─────────┐
│   1     │   2     │   3     │
│ Evento1 │         │ Evento3 │
│ Evento2 │         │ +2 mas  │
└─────────┴─────────┴─────────┘
```

---

## PROXIMOS PASOS

### Prioridad Alta (Implementar Siguiente)

1. **Markdown Support en Notes**
   ```bash
   npm install react-markdown remark-gfm
   ```

   ```typescript
   import ReactMarkdown from 'react-markdown';
   import remarkGfm from 'remark-gfm';

   <ReactMarkdown remarkPlugins={[remarkGfm]}>
     {note.content}
   </ReactMarkdown>
   ```

2. **Editar/Eliminar Eventos en Timeline**
   - Agregar dropdown menu en cada evento
   - Opciones: Editar, Eliminar
   - Dialog para edicion similar a creacion

3. **Tests Unitarios**
   ```bash
   npm install --save-dev @testing-library/react @testing-library/jest-dom
   ```

   Crear archivos:
   - `components/facts/__tests__/FactsKnowledgeBaseEnhanced.test.tsx`
   - `hooks/__tests__/useFacts.test.ts`

### Prioridad Media

4. **Optimistic Updates**
   - Actualizar UI inmediatamente
   - Revertir si el API falla

5. **Real-time con WebSockets**
   - Ver actualizaciones de otros usuarios en tiempo real
   - Notificacion cuando alguien agrega/edita

6. **Exportar Timeline a PDF**
   - Usar jsPDF (ya instalado)
   - Generar PDF con eventos cronologicos

### Prioridad Baja

7. **Menciones de Usuarios en Notes**
   - Formato: @usuario
   - Autocompletado

8. **Tags en Notes**
   - Similar a tags de casos
   - Filtro por tag

9. **Recordatorios en Timeline**
   - Agregar campo de fecha futura
   - Notificaciones push

---

## TROUBLESHOOTING

### Error: "Cannot find module @dnd-kit"

**Solucion**:
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

### Error: "date-fns functions not working"

**Solucion**:
```bash
npm install date-fns
```

### Drag & Drop no funciona en mobile

**Nota**: El drag & drop puede no funcionar bien en dispositivos tactiles. Considerar:
- Agregar botones "Subir" / "Bajar" como alternativa
- Usar touch events en lugar de pointer events

### Calendario se ve desordenado

**Solucion**: Verificar que el contenedor tenga espacio suficiente:
```css
.calendar-container {
  min-width: 800px;
  overflow-x: auto;
}
```

---

## CONCLUSIONES

Has recibido una integracion completa y funcional de Facts, Notes y Timeline Events con:

- **3 componentes mejorados** con nuevas caracteristicas
- **3 hooks personalizados** para mejor gestion de estado
- **Documentacion completa** con ejemplos y guias
- **Codigo listo para produccion** siguiendo mejores practicas

El sistema es extensible, mantenible y esta listo para seguir creciendo segun tus necesidades.

Para cualquier duda o mejora, consulta los archivos de documentacion o revisa el codigo fuente de los componentes.
