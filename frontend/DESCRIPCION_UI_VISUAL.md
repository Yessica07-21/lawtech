# Descripcion Visual de la UI - Facts, Notes y Timeline

## VISTA GENERAL DE LA PAGINA DE CASO

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  WAIAS - Sistema de Gestion Legal                              [Dark Mode] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ← Volver     📋 Caso #12345: Tutela Maria Gonzalez            [Editar] 📥 │
│                                                                             │
│  [Tutela] [En Proceso]   #Urgente #Salud                                   │
│                                                                             │
├──────────────┬──────────────┬──────────────┬──────────────────────────────┤
│  💡 Hechos   │  📝 Notas    │  📅 Timeline │  📄 Documentos              │
│   Relevantes │              │              │                              │
│      8       │      12      │      25      │      5                       │
│   de 15      │    Notas     │   Eventos    │   Documentos                 │
└──────────────┴──────────────┴──────────────┴──────────────────────────────┘
│                                                                             │
│  ┌─────────┬─────────┬─────────┬─────────┐                                │
│  │ Hechos  │  Notas  │Timeline │ Docs    │                                │
│  └─────────┴─────────┴─────────┴─────────┘                                │
│                                                                             │
│  [CONTENIDO DEL TAB SELECCIONADO]                                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## TAB 1: HECHOS (FactsKnowledgeBaseEnhanced)

### Layout General

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  💡 Base de Conocimiento    [15 hechos] [⭐ 8 relevantes]                  │
│                                                                             │
│  [🔍 Buscar en hechos...]  [Filtrar: Todos los tipos ▼]  [+ Agregar] [📥]│
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ ≡ 📄 [Hecho] #1                                    ⭐ [...]           │ │
│  │                                                                       │ │
│  │   El paciente fue diagnosticado con diabetes tipo 2 el 15/03/2024.   │ │
│  │   Se requiere tratamiento inmediato segun recomendacion medica.      │ │
│  │   ───────────────────────────────────────────────────────────────    │ │
│  │   📎 Archivo: historia_clinica.pdf                                   │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ ≡ 📅 [Fecha] #2                                       [...]           │ │
│  │                                                                       │ │
│  │   15 de marzo de 2024: Fecha del diagnostico inicial                 │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ ≡ 👤 [Nombre] #3                                   ⭐ [...]           │ │
│  │                                                                       │ │
│  │   Dr. Roberto Martinez - Medico tratante                             │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ ≡ 🎯 [Pretension] #4                              ⭐ [...]           │ │
│  │                                                                       │ │
│  │   Solicitar autorizacion de tratamiento y cobertura integral         │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Caracteristicas Visuales

1. **Icono de Drag & Drop (≡)**
   - Aparece a la izquierda de cada card
   - Cambia el cursor a "grab" al hacer hover
   - Se puede arrastrar para reordenar

2. **Colores por Tipo**
   - Hecho (📄): Azul
   - Fecha (📅): Purpura
   - Nombre (👤): Verde
   - Pretension (🎯): Naranja
   - Contexto (ℹ️): Gris

3. **Estrella de Relevancia (⭐)**
   - Amarilla rellena si es relevante
   - Gris vacia si no es relevante
   - Click para toggle

4. **Busqueda con Resaltado**
   ```
   Buscar: "diabetes"

   Resultado:
   El paciente fue diagnosticado con [diabetes] tipo 2...
                                      ^^^^^^^^
                                    (resaltado amarillo)
   ```

5. **Menu Contextual ([...])**
   ```
   ┌──────────────────────────┐
   │ ✏️  Editar               │
   │ ⭐ Marcar como relevante  │
   │ 🗑️  Eliminar              │
   └──────────────────────────┘
   ```

---

## TAB 2: NOTAS (StickyNotesWall)

### Layout General

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  📌 Notas Rapidas (12)                                  [+ Nueva Nota]      │
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                     │
│  │     🔴       │  │     🔴       │  │     🔴       │                     │
│  │  (pin rojo)  │  │              │  │              │                     │
│  │┌────────────┐│  │┌────────────┐│  │┌────────────┐│                     │
│  ││  JG  Ana   ││  ││  MP  Mario ││  ││  LR  Laura ││                     │
│  ││            ││  ││            ││  ││            ││                     │
│  ││Recordar    ││  ││Audiencia   ││  ││Revisar exp ││                     │
│  ││solicitar   ││  ││programada  ││  ││medico antes││                     │
│  ││certificado ││  ││para el 5   ││  ││de reunion  ││                     │
│  ││medico      ││  ││de diciembre││  ││            ││                     │
│  ││actualizado ││  ││a las 10am  ││  ││            ││                     │
│  ││            ││  ││            ││  ││            ││                     │
│  ││            ││  ││            ││  ││            ││                     │
│  ││25 Nov 14:30││  ││25 Nov 16:45││  ││26 Nov 09:15││                     │
│  │└────────────┘│  │└────────────┘│  │└────────────┘│                     │
│  │  [Amarillo]  │  │    [Rosa]    │  │    [Azul]    │                     │
│  │  Rotada +2°  │  │  Rotada -1°  │  │  Rotada +1°  │                     │
│  └──────────────┘  └──────────────┘  └──────────────┘                     │
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                     │
│  │     🔴       │  │     🔴       │  │     🔴       │                     │
│  │┌────────────┐│  │┌────────────┐│  │┌────────────┐│                     │
│  ││  AG  Admin ││  ││  JM  Juan  ││  ││  MR  Maria ││                     │
│  ││            ││  ││            ││  ││            ││                     │
│  ││[Contenido  ││  ││[Contenido  ││  ││[Contenido  ││                     │
│  ││de la nota] ││  ││de la nota] ││  ││de la nota] ││                     │
│  ││            ││  ││            ││  ││            ││                     │
│  │└────────────┘│  │└────────────┘│  │└────────────┘│                     │
│  │   [Verde]    │  │  [Purpura]   │  │  [Naranja]   │                     │
│  └──────────────┘  └──────────────┘  └──────────────┘                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Caracteristicas Visuales

1. **Pin Decorativo (🔴)**
   - Circulo rojo en la parte superior de cada nota
   - Simula un pin de corcho real

2. **Avatar con Iniciales**
   - Circulo con 2 letras del nombre del usuario
   - Colores generados automaticamente

3. **Colores Rotativos**
   - 6 colores: amarillo, rosa, azul, verde, purpura, naranja
   - Se asignan ciclicamente

4. **Rotacion Visual**
   - Cada nota esta ligeramente rotada (-2° a +2°)
   - Crea efecto de notas "pegadas" de forma casual
   - Hover: vuelve a rotacion 0° y aumenta escala

5. **Interaccion Hover**
   ```
   Estado Normal:     Estado Hover:
   ┌──────────┐       ┌────────────┐
   │  Nota    │  →    │   Nota     │
   │  +2°     │       │   0°       │
   │  100%    │       │   105%     │
   └──────────┘       └────────────┘
   (rotada)           (recta y mas grande)
   ```

6. **Edicion Inline**
   - Solo visible para el propietario
   - Botones: [✏️ Editar] [❌ Eliminar]
   - Al editar, aparece textarea en lugar del contenido

---

## TAB 3: TIMELINE (EnhancedTimelineWithCalendar)

### Vista Lista (Default)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ⏱️ Linea de Tiempo (25 eventos)                                            │
│                                                                             │
│  [📋 Lista] [📅 Calendario]  [Filtrar: Todos ▼]  [+ Nuevo Evento]          │
│                                                                             │
│  ┌───┐                                                                      │
│  │ 📤│ ──┐                                                                  │
│  └───┘   │  ┌────────────────────────────────────────────────────────────┐│
│          └─→│ Archivo: historia_clinica.pdf          [Archivo]           ││
│     │       │ Tipo: PDF - Entrada                                        ││
│     │       │                                                             ││
│     │       │                                    26 Nov, 10:30            ││
│     │       └────────────────────────────────────────────────────────────┘│
│     │                                                                      │
│  ┌───┐                                                                      │
│  │ ⚖️│ ──┐                                                                  │
│  └───┘   │  ┌────────────────────────────────────────────────────────────┐│
│          └─→│ Audiencia preliminar programada    [Evento] ⭐             ││
│     │       │ Evento: Audiencia                                          ││
│     │       │                                                             ││
│     │       │ ▼ Ver detalles                                             ││
│     │       │   ┌──────────────────────────────────────────────────────┐ ││
│     │       │   │ Lugar: Juzgado 5to Civil                             │ ││
│     │       │   │ Juez: Dra. Carmen Rodriguez                          │ ││
│     │       │   │ Hora: 10:00 AM                                       │ ││
│     │       │   └──────────────────────────────────────────────────────┘ ││
│     │       │                                    25 Nov, 14:20            ││
│     │       └────────────────────────────────────────────────────────────┘│
│     │                                                                      │
│  ┌───┐                                                                      │
│  │ 📝│ ──┐                                                                  │
│  └───┘   │  ┌────────────────────────────────────────────────────────────┐│
│          └─→│ Documento v1                           [Documento]         ││
│     │       │ Generado por: ai - Primera version                         ││
│     │       │                                                             ││
│     │       │                                    24 Nov, 16:45            ││
│     │       └────────────────────────────────────────────────────────────┘│
│     │                                                                      │
│  ┌───┐                                                                      │
│  │ 🔔│ ──┐                                                                  │
│  └───┘   │  ┌────────────────────────────────────────────────────────────┐│
│          └─→│ Notificacion de demanda                [Evento]            ││
│             │ Evento: Notificacion                                        ││
│             │                                                             ││
│             │                                    23 Nov, 09:00            ││
│             └────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Vista Calendario (Nueva)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ⏱️ Linea de Tiempo (25 eventos)                                            │
│                                                                             │
│  [📋 Lista] [📅 Calendario]  [Filtrar: Todos ▼]  [+ Nuevo Evento]          │
│                                                                             │
│  Noviembre 2024                      [← Anterior] [Hoy] [Siguiente →]     │
│                                                                             │
│  ┌─────┬─────┬─────┬─────┬─────┬─────┬─────┐                              │
│  │ Dom │ Lun │ Mar │ Mie │ Jue │ Vie │ Sab │                              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤                              │
│  │     │     │     │     │  1  │  2  │  3  │                              │
│  │     │     │     │     │     │     │     │                              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤                              │
│  │  4  │  5  │  6  │  7  │  8  │  9  │ 10  │                              │
│  │     │ ⚖️  │     │     │     │     │     │                              │
│  │     │Aud..│     │     │     │     │     │                              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤                              │
│  │ 11  │ 12  │ 13  │ 14  │ 15  │ 16  │ 17  │                              │
│  │     │     │     │     │     │     │     │                              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤                              │
│  │ 18  │ 19  │ 20  │ 21  │ 22  │ 23  │ 24  │                              │
│  │     │     │     │     │     │ 🔔  │ 📝  │                              │
│  │     │     │     │     │     │Not..│Doc..│                              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤                              │
│  │ 25  │*26* │ 27  │ 28  │ 29  │ 30  │     │                              │
│  │ ⚖️  │═══  │     │     │     │     │     │                              │
│  │Aud..│ 📤  │     │     │     │     │     │                              │
│  │ 🔔  │Hist.│     │     │     │     │     │                              │
│  │Not..│ 📝  │     │     │     │     │     │                              │
│  │ +1  │Doc..│     │     │     │     │     │                              │
│  └─────┴─────┴─────┴─────┴─────┴─────┴─────┘                              │
│                                                                             │
│  * = Dia actual (resaltado con borde azul)                                 │
│  +1 = Indica que hay 1 evento mas que no se muestra                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Caracteristicas Visuales del Timeline

1. **Iconos por Tipo de Evento**
   - ⚖️ Audiencia (gavel)
   - 🔔 Notificacion (bell)
   - 📝 Presentacion (file-text)
   - ✅ Resolucion (check-circle)
   - ⚖️ Recurso (scale)
   - ⚠️ Apelacion (alert-circle)
   - ⚖️ Sentencia (gavel)
   - 📅 Otro (calendar)
   - 📤 Archivo (upload)
   - ✏️ Documento (edit)

2. **Colores por Tipo**
   - Audiencia: Purpura
   - Notificacion: Azul
   - Presentacion: Verde
   - Resolucion: Indigo
   - Recurso: Naranja
   - Apelacion: Rojo
   - Sentencia: Gris oscuro
   - Otro: Gris
   - Archivo: Azul
   - Documento: Purpura

3. **Metadata Expandible**
   - Accordion con "▼ Ver detalles"
   - Muestra campos JSON en formato legible
   - Fondo gris claro para destacar

4. **Linea de Tiempo Vertical**
   - Linea vertical continua que conecta eventos
   - Circulos coloreados para cada evento
   - Mas recientes arriba

5. **Vista Calendario**
   - Grid 7x6 (dias de la semana)
   - Maximo 3 eventos por dia
   - "+X mas" si hay mas eventos
   - Dia actual con borde azul

---

## DIALOGS Y MODALS

### Dialog: Crear/Editar Hecho

```
┌──────────────────────────────────────────────────────────────┐
│  ✕                                                           │
│                                                              │
│  Nuevo Hecho                                                 │
│  Agregue un nuevo hecho a la base de conocimiento del caso  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Tipo de Hecho                                          │ │
│  │ [Hecho                                            ▼]   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Contenido                                              │ │
│  │ ┌────────────────────────────────────────────────────┐ │ │
│  │ │ Describa el hecho...                               │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ └────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ☑️ ⭐ Marcar como relevante                                │
│                                                              │
│                                                              │
│                           [Cancelar]  [Crear Hecho]         │
└──────────────────────────────────────────────────────────────┘
```

### Dialog: Crear Evento

```
┌──────────────────────────────────────────────────────────────┐
│  ✕                                                           │
│                                                              │
│  Nuevo Evento en la Linea de Tiempo                         │
│  Registre un nuevo evento legal o administrativo del caso   │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Tipo de Evento                                         │ │
│  │ [Audiencia                                        ▼]   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Descripcion                                            │ │
│  │ ┌────────────────────────────────────────────────────┐ │ │
│  │ │ Describa el evento...                              │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ │                                                    │ │ │
│  │ └────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│                                                              │
│                           [Cancelar]  [Crear Evento]        │
└──────────────────────────────────────────────────────────────┘
```

---

## ESTADOS Y ANIMACIONES

### Loading State

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                  ⏳ Cargando hechos...                      │
│                                                             │
│              ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Empty State - Facts

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                      📄                                     │
│                   (icono grande)                            │
│                                                             │
│           No hay hechos registrados para este caso          │
│                                                             │
│                 [+ Agregar Primer Hecho]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Empty State - Notes

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                      📌                                     │
│                 ┌──────────┐                                │
│                 │ (Post-it)│                                │
│                 └──────────┘                                │
│                                                             │
│                No hay notas en este caso                    │
│                                                             │
│                 [+ Crear Primera Nota]                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Toast Notifications

```
┌─────────────────────────────────┐
│ ✅ Hecho creado exitosamente    │  (Verde, esquina superior derecha)
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ ⚠️ Error al actualizar hecho    │  (Rojo, esquina superior derecha)
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ ℹ️ Orden actualizado            │  (Azul, esquina superior derecha)
└─────────────────────────────────┘
```

### Drag & Drop Animation

```
Estado Normal:
┌─────────────────────────┐
│ ≡ 📄 [Hecho] #1        │
│   Contenido...         │
└─────────────────────────┘

Durante Drag:
┌─────────────────────────┐
│ ≡ 📄 [Hecho] #1        │  ← Sombra mas grande
│   Contenido...         │     Opacidad 50%
└─────────────────────────┘     Cursor: grabbing

Espacio para Drop:
┌─────────────────────────┐
│ ≡ 📄 [Hecho] #2        │
└─────────────────────────┘
    ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲    ← Indicador de zona de drop
┌─────────────────────────┐
│ ≡ 📄 [Hecho] #3        │
└─────────────────────────┘
```

### Hover Effects

```
Facts Card Hover:
┌─────────────────────────┐      ┌─────────────────────────┐
│ ≡ 📄 [Hecho] #1        │  →   │ ≡ 📄 [Hecho] #1        │
│   Contenido...         │      │   Contenido...         │
└─────────────────────────┘      └─────────────────────────┘
(Sin sombra)                     (Sombra mediana)

Notes Card Hover:
┌──────────────┐                 ┌────────────────┐
│  Nota        │       →         │   Nota         │
│  +2°         │                 │   0°           │
│  100%        │                 │   105%         │
└──────────────┘                 └────────────────┘
(Rotada)                         (Recta + grande)
```

---

## RESPONSIVE DESIGN

### Desktop (>= 1024px)

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: Titulo + Stats + Acciones                          │
├─────────────────────────────────────────────────────────────┤
│  TABS: [Hechos] [Notas] [Timeline] [Documentos]            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  CONTENT:                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Item 1    │  │   Item 2    │  │   Item 3    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│  (Grid: 3 columnas)                                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Tablet (768px - 1023px)

```
┌─────────────────────────────────────────┐
│  HEADER: Titulo + Stats                │
│          Acciones                       │
├─────────────────────────────────────────┤
│  TABS: Scroll horizontal                │
├─────────────────────────────────────────┤
│                                         │
│  CONTENT:                               │
│  ┌───────────────┐  ┌───────────────┐  │
│  │    Item 1     │  │    Item 2     │  │
│  └───────────────┘  └───────────────┘  │
│  (Grid: 2 columnas)                    │
│                                         │
└─────────────────────────────────────────┘
```

### Mobile (< 768px)

```
┌────────────────────────────┐
│  HEADER: Titulo            │
│          Stats (2x2 grid)  │
│          Acciones          │
├────────────────────────────┤
│  TABS: Horizontal scroll   │
├────────────────────────────┤
│                            │
│  CONTENT:                  │
│  ┌────────────────────────┐│
│  │       Item 1           ││
│  └────────────────────────┘│
│  ┌────────────────────────┐│
│  │       Item 2           ││
│  └────────────────────────┘│
│  (Grid: 1 columna)         │
│                            │
└────────────────────────────┘
```

---

## TEMAS (Dark Mode)

### Light Mode

```
Background:   #FFFFFF (Blanco)
Text:         #1F2937 (Gris oscuro)
Borders:      #E5E7EB (Gris claro)
Primary:      #3B82F6 (Azul)
Cards:        #F9FAFB (Gris muy claro)
```

### Dark Mode

```
Background:   #1F2937 (Gris oscuro)
Text:         #F3F4F6 (Gris muy claro)
Borders:      #374151 (Gris medio)
Primary:      #60A5FA (Azul claro)
Cards:        #111827 (Gris muy oscuro)
```

### Ejemplo Visual

```
Light Mode:
┌─────────────────────────────┐
│  📄 Hecho #1                │  (Fondo blanco, texto negro)
│  Contenido del hecho...     │
└─────────────────────────────┘

Dark Mode:
┌─────────────────────────────┐
│  📄 Hecho #1                │  (Fondo gris oscuro, texto blanco)
│  Contenido del hecho...     │
└─────────────────────────────┘
```

---

## ACCESIBILIDAD

### Keyboard Navigation

- **Tab**: Navegar entre elementos focuseables
- **Enter**: Activar botones y links
- **Escape**: Cerrar dialogs
- **Arrow Keys**: Navegar en dropdowns y selects
- **Space**: Toggle checkboxes

### Screen Reader Support

- Todos los botones tienen `aria-label`
- Los iconos decorativos tienen `aria-hidden="true"`
- Los formularios tienen labels asociados
- Los dialogs tienen roles ARIA correctos

### Focus Indicators

```
Elemento sin focus:
[Boton]

Elemento con focus:
[═Boton═]  (Borde azul de 2px)
```

---

Esta descripcion visual proporciona una representacion detallada de como se ve y funciona cada componente en el sistema. Para ver la implementacion real, ejecutar el proyecto y navegar a la pagina de detalle de un caso.

