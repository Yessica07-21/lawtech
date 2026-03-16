# ✅ CHECKLIST DE TESTING - FASE 1

**Fecha:** _________
**Tester:** _________
**Versión:** 1.0

---

## 🚀 SETUP INICIAL

### Preparación del Entorno

- [ ] **Backend compilando sin errores**
  ```bash
  cd backend && npm run build
  ```

- [ ] **Frontend compilando sin errores**
  ```bash
  cd frontend && npm run build
  ```

- [ ] **Base de datos tiene datos de seed**
  - Verificar que hay documentos en la DB
  - Al menos 9 documentos con versiones

- [ ] **Servicios iniciados**
  - [ ] Backend corriendo en puerto 3000
  - [ ] Frontend corriendo (verificar puerto en consola)

---

## 🔌 TESTING DE BACKEND (API)

### Obtener ID de Caso de la DB
```sql
-- Conectar a la DB y ejecutar:
SELECT id, title FROM cases LIMIT 5;
```
**Anota un caseId:** `_________________________`

### Endpoints

- [ ] **GET /api/documents/case/:caseId**
  ```bash
  curl http://localhost:3000/api/documents/case/{TU-CASE-ID}
  ```
  - [ ] Retorna array de documentos
  - [ ] Cada documento tiene: id, title, status, documentType, versions, _count
  - [ ] Status code 200

- [ ] **GET /api/documents/:id**
  - [ ] Usa un documentId del resultado anterior
  - [ ] Retorna documento completo con versions array
  - [ ] Versiones incluyen metadata
  - [ ] Status code 200

- [ ] **GET /api/documents/:id/progress**
  ```bash
  curl http://localhost:3000/api/documents/{DOCUMENT-ID}/progress
  ```
  - [ ] Retorna objeto con: currentStage, completedStages, pendingStages, progressPercentage
  - [ ] `progressPercentage` es un número entre 0-100
  - [ ] `allStages` es un array
  - [ ] Status code 200

### Verificación de Datos
- [ ] Al menos un documento tiene status "borrador"
- [ ] Al menos un documento tiene status "en_revision"
- [ ] Al menos un documento tiene múltiples versiones (versions.length > 1)

---

## 🖥️ TESTING DE FRONTEND

### 📄 Página: Lista de Documentos
**URL:** `/cases/{TU-CASE-ID}/documents`

#### Header
- [ ] Título "Documentos del Caso" visible
- [ ] Descripción "Gestiona los documentos legales..." visible
- [ ] Botón "Nuevo Documento" presente

#### Stats Cards (4 cards horizontales)
- [ ] Card "Total de Documentos" muestra un número
- [ ] Card "Borradores" muestra número en gris
- [ ] Card "En Revisión" muestra número en azul
- [ ] Card "Finalizados" muestra número en verde
- [ ] Los números suman correctamente

#### Tabs de Filtros
- [ ] 4 Tabs visibles: Todos, Borradores, En Revisión, Finalizados
- [ ] Cada tab muestra contador en paréntesis
- [ ] Tab "Todos" está seleccionado por defecto

#### Grid de Documentos
- [ ] Se muestra grid de cards (3 columnas en desktop)
- [ ] Cada card tiene:
  - [ ] Icono de documento
  - [ ] Badge de tipo (Tutela, Derecho de Petición, etc.)
  - [ ] Título del documento
  - [ ] Badge de estado (Borrador/En Revisión/Final)
  - [ ] Icono de estado (reloj/alerta/check)
  - [ ] Texto "X versión/versiones"
  - [ ] Info de última versión (Generado por: IA/Humano)
  - [ ] Fechas de creación y actualización
  - [ ] Botón "Ver Progreso y Versiones"
  - [ ] Menú de 3 puntos (⋮)

#### Interactividad
- [ ] Click en tab "Borradores" filtra solo borradores
- [ ] Click en tab "En Revisión" filtra solo en revisión
- [ ] Click en tab "Finalizados" filtra solo finalizados
- [ ] Click en "Volver a Todos" muestra todos
- [ ] Hover sobre card muestra sombra más pronunciada
- [ ] Click en menú ⋮ abre dropdown con opciones:
  - [ ] "Ver Detalles"
  - [ ] "Descargar Última Versión" (si hay versiones)

#### Estado Vacío (Opcional)
- [ ] Si filtras un estado sin documentos, muestra mensaje apropiado
- [ ] Mensaje incluye icono de documento
- [ ] Mensaje dice algo como "No hay documentos con el estado X"

---

### 📄 Página: Detalle de Documento
**URL:** Click en cualquier documento de la lista

#### Header
- [ ] Botón "Volver" visible y funciona (regresa a lista)
- [ ] Título del documento se muestra correctamente
- [ ] Subtítulo con "Tipo: ... • Estado: ..." visible
- [ ] Botón "Dar Feedback" visible
- [ ] Botón "Generar Documento" o "Regenerar" visible

#### Info Cards (3 cards horizontales)
- [ ] Card "Versiones Totales" muestra número correcto
- [ ] Card "Progreso" muestra porcentaje con símbolo %
- [ ] Card "Etapa Actual" muestra nombre de etapa legible

#### Tabs Principales
- [ ] 3 Tabs visibles:
  - [ ] "Progreso" con icono de reloj
  - [ ] "Historial de Versiones" con icono de documento y contador
  - [ ] "Sugerencias" (puede estar deshabilitado si no hay sugerencias)
- [ ] Tab "Progreso" está seleccionado por defecto

---

### 🎯 TAB: PROGRESO

#### Card de Progreso
- [ ] Título "Progreso del Documento" visible
- [ ] Badge con porcentaje (ej: "42% Completado")
- [ ] Barra de progreso visual (azul)
- [ ] Barra muestra porcentaje correcto visualmente

#### Info General
- [ ] Muestra "Tipo de Documento": tutela/derecho_peticion/etc
- [ ] Muestra "Total de Versiones": número

#### Lista de Etapas
Cada etapa debe mostrar:

**Etapas Completadas:**
- [ ] Icono de check verde (✓)
- [ ] Fondo verde claro
- [ ] Texto "Completada" en verde

**Etapa Actual:**
- [ ] Icono de reloj azul animado (⏰)
- [ ] Fondo azul claro
- [ ] Badge "Actual" en azul
- [ ] Texto "En progreso..."

**Etapas Pendientes:**
- [ ] Icono de círculo vacío gris (○)
- [ ] Fondo gris claro
- [ ] Texto en gris

#### Siguiente Etapa
- [ ] Si no está completo, muestra card amarillo con:
  - [ ] Icono de alerta
  - [ ] Texto "Siguiente Etapa"
  - [ ] Nombre de la siguiente etapa

#### Documento Completado
- [ ] Si está 100% completo, muestra card verde con:
  - [ ] Icono de check
  - [ ] Texto "Documento completado y listo para uso"

#### Última Versión
- [ ] Sección "Última Versión" visible
- [ ] Muestra: Versión, Generada por, Paso, Fecha
- [ ] Fecha en formato español (ej: "27/11/2025")

---

### 📚 TAB: HISTORIAL DE VERSIONES

#### Header del Historial
- [ ] Título "Historial de Versiones"
- [ ] Badge con contador total de versiones

#### Lista de Versiones
Verificar versión más reciente (primera):

**Versión Colapsada:**
- [ ] Badge "Última" visible en la primera versión
- [ ] Icono de Bot (🤖) si es IA, o User (👤) si es humano
- [ ] Número de versión correcto
- [ ] Texto "Generado por IA" o "Editado por [nombre]"
- [ ] Fecha formateada en español
- [ ] Badge "Tiene sugerencias" (si aplica)
- [ ] Badge de paso/etapa
- [ ] Botón de expandir (chevron)

**Al Expandir Versión:**
- [ ] Click en chevron expande la versión
- [ ] Se muestra contenido adicional:

**Si es generada por IA:**
- [ ] Sección "Información de IA"
- [ ] Muestra "Modelo: gpt-4" (o el modelo usado)
- [ ] Muestra "Contenido: ..." si existe

**Si es editada por humano:**
- [ ] Sección "Edición Humana"
- [ ] Muestra "Editor: [nombre]"
- [ ] Muestra "Cambios: [descripción]"
- [ ] Muestra "Comentarios: ..." si existen
- [ ] Muestra estrellas de calificación si existe

**Si tiene Sugerencias:**
- [ ] Sección "Sugerencias del Agente"
- [ ] Cards con colores diferenciados:
  - [ ] **Advertencias** - Fondo amarillo (amber)
    - Icono de alerta
    - Lista con bullets
  - [ ] **Siguientes Pasos** - Fondo azul
    - Lista numerada (1, 2, 3...)
  - [ ] **Sugerencias** - Fondo morado (purple)
    - Icono de bombilla
    - Lista con bullets
  - [ ] **Fundamentos Jurídicos** - Fondo verde
    - Icono de balanza
    - Lista con bullets

**Botón de Descarga:**
- [ ] Botón "Descargar esta versión" visible
- [ ] Click muestra mensaje (por ahora solo console.log)

#### Verificar Múltiples Versiones
- [ ] Si hay múltiples versiones, todas se muestran en orden (más reciente primero)
- [ ] Solo la primera tiene badge "Última"
- [ ] Scroll funciona si hay muchas versiones (ScrollArea)

---

### 💡 TAB: SUGERENCIAS

**Si NO hay sugerencias:**
- [ ] Tab está deshabilitado (gris)
- [ ] No se puede hacer click

**Si HAY sugerencias:**
- [ ] Tab tiene badge de notificación (!)
- [ ] Click en tab muestra las sugerencias

#### Card de Header
- [ ] Título "Sugerencias de la Última Versión"
- [ ] Muestra número de versión y fecha

#### Accordion de Sugerencias
Verificar cada tipo de sugerencia que exista en los datos:

**Advertencias:**
- [ ] Título con icono de alerta (⚠️)
- [ ] Badge con contador de advertencias
- [ ] Al expandir muestra lista con puntos
- [ ] Fondo amarillo

**Siguientes Pasos:**
- [ ] Título con icono de flecha (➡️)
- [ ] Badge con contador
- [ ] Lista numerada (círculos con números)
- [ ] Fondo azul

**Sugerencias de Mejora:**
- [ ] Título con icono de bombilla (💡)
- [ ] Badge con contador
- [ ] Lista con iconos de bombilla
- [ ] Fondo morado

**Fundamentos Jurídicos:**
- [ ] Título con icono de balanza (⚖️)
- [ ] Badge con contador
- [ ] Lista con iconos de balanza
- [ ] Fondo verde

**Jurisprudencia Aplicable:**
- [ ] Título con icono de libro (📚)
- [ ] Badge con contador
- [ ] Cada item muestra:
  - [ ] Nombre de sentencia
  - [ ] Badge con año
  - [ ] Nombre de la corte
  - [ ] Separador
  - [ ] Relevancia
- [ ] Fondo índigo

**Normativa Aplicable:**
- [ ] Título con icono de documento (📄)
- [ ] Badge con contador
- [ ] Cada item muestra:
  - [ ] Nombre de la norma
  - [ ] Badges con artículos relevantes
  - [ ] Separador
  - [ ] Relevancia
- [ ] Fondo teal

#### Interactividad del Accordion
- [ ] Click en un item lo expande/colapsa
- [ ] Múltiples items pueden estar expandidos simultáneamente
- [ ] Advertencias y Siguientes Pasos están expandidos por defecto

---

### 📝 MODAL: DAR FEEDBACK

#### Abrir Modal
- [ ] Click en botón "Dar Feedback" abre el modal
- [ ] Modal aparece con overlay oscuro
- [ ] Modal centrado en pantalla

#### Header del Modal
- [ ] Título "Revisar Versión X" (X es el número de versión)
- [ ] Descripción "Proporciona feedback sobre esta versión..."
- [ ] Botón X para cerrar en esquina superior derecha

#### Info de la Versión
- [ ] Card gris con info:
  - [ ] "Generada por: Inteligencia Artificial" o "Usuario Humano"
  - [ ] "Paso/Etapa: [nombre del paso]"

#### Resumen de Sugerencias del Agente (si existen)
- [ ] Sección "Sugerencias del Agente IA"
- [ ] Muestra hasta 3 advertencias (si existen)
- [ ] Muestra hasta 3 siguientes pasos (si existen)
- [ ] Cards con colores apropiados

#### Decisión: Aprobar/Rechazar
- [ ] 2 botones lado a lado:
  - [ ] **Aprobar Versión** (izquierda)
    - Icono de check
    - Texto "Esta versión está lista"
    - Se pone verde al seleccionar
  - [ ] **Requiere Cambios** (derecha)
    - Icono de X
    - Texto "Necesita mejoras"
    - Se pone rojo al seleccionar
- [ ] Solo uno puede estar activo a la vez
- [ ] Click en uno deselecciona el otro

#### Calificación con Estrellas
- [ ] 5 estrellas clickeables
- [ ] Al hacer click en estrella 3, se llenan las 3 primeras
- [ ] Estrellas llenas son amarillas
- [ ] Estrellas vacías son grises
- [ ] Muestra texto "X de 5 estrellas" al lado

#### Comentarios Generales
- [ ] Label "Comentarios Generales"
- [ ] Textarea con placeholder apropiado
- [ ] Se puede escribir texto
- [ ] Textarea crece/decrece (4 filas)

#### Cambios Sugeridos
- [ ] Solo visible si se selecciona "Requiere Cambios"
- [ ] Label "Cambios Específicos a Realizar"
- [ ] Textarea con placeholder
- [ ] Texto de ayuda debajo: "Sé lo más específico posible..."

#### Botones de Acción (Footer)
- [ ] 2 botones:
  - [ ] **Cancelar** (outline, izquierda)
  - [ ] **Enviar Feedback** (primario, derecha con icono)
- [ ] Botón "Enviar Feedback" deshabilitado si:
  - No hay comentarios Y no está aprobado
- [ ] Click en "Cancelar" cierra el modal
- [ ] Click en "Enviar Feedback":
  - [ ] Muestra toast de confirmación
  - [ ] Cierra el modal
  - [ ] Resetea el formulario

---

## 📱 TESTING DE RESPONSIVIDAD

### Desktop (>1280px)
- [ ] Grid de documentos: 3 columnas
- [ ] Stats cards: 4 columnas en fila
- [ ] Todo el contenido visible sin scroll horizontal
- [ ] Modal ocupa ~2/3 del ancho de pantalla

### Tablet (768px - 1280px)
- [ ] Grid de documentos: 2 columnas
- [ ] Stats cards: 2 columnas
- [ ] Navegación adaptada
- [ ] Modal ocupa ~80% del ancho

### Mobile (<768px)
- [ ] Grid de documentos: 1 columna
- [ ] Stats cards: 1 columna (apiladas verticalmente)
- [ ] Botones apilados verticalmente
- [ ] Modal ocupa 95% del ancho
- [ ] Texto legible sin zoom
- [ ] Tabs scrolleables horizontalmente si no caben

**Para probar:** Redimensiona la ventana del navegador o usa DevTools (F12) → Toggle device toolbar

---

## 🔄 TESTING DE INTERACCIONES

### Navegación
- [ ] Click en "Volver" desde detalle regresa a lista
- [ ] URL cambia correctamente al navegar
- [ ] Botón "Atrás" del navegador funciona
- [ ] Click en documento de la lista abre detalle

### Estados de Carga
- [ ] Al entrar a lista, muestra spinner de carga
- [ ] Al entrar a detalle, muestra spinner de carga
- [ ] Mensaje "Cargando documento..." visible

### Estados de Error
- [ ] URL con documentId inválido muestra:
  - [ ] Icono de documento
  - [ ] Mensaje "Documento no encontrado"
  - [ ] Botón "Volver a Documentos"

### Toasts/Notificaciones
- [ ] Al enviar feedback: Toast de éxito
- [ ] Al hacer click en "Descargar": Toast informativo
- [ ] Al hacer click en "Generar": Toast informativo

### Transiciones
- [ ] Tabs cambian suavemente (sin saltos)
- [ ] Modal aparece con animación
- [ ] Hover effects son suaves
- [ ] Cards se expanden suavemente

---

## 🎨 TESTING VISUAL

### Colores y Estilos
- [ ] Colores consistentes en toda la aplicación
- [ ] Advertencias siempre en amarillo (amber)
- [ ] Siguientes pasos siempre en azul
- [ ] Sugerencias siempre en morado
- [ ] Fundamentos siempre en verde
- [ ] Estados completados en verde
- [ ] Estado actual en azul
- [ ] Estados pendientes en gris

### Tipografía
- [ ] Títulos se leen claramente
- [ ] Texto de tamaño apropiado
- [ ] No hay texto cortado
- [ ] Fechas en formato español

### Iconos
- [ ] Todos los iconos cargan correctamente
- [ ] Iconos tienen tamaño apropiado
- [ ] Iconos tienen color apropiado
- [ ] No hay iconos rotos (□ o ?)

### Spacing
- [ ] Espaciado consistente entre elementos
- [ ] Cards no están pegados entre sí
- [ ] Padding apropiado dentro de cards
- [ ] Margins apropiados

---

## 🐛 TESTING DE CASOS EDGE

### Datos Especiales
- [ ] Documento sin versiones muestra mensaje apropiado
- [ ] Documento con 1 sola versión funciona correctamente
- [ ] Documento con muchas versiones (>10) tiene scroll
- [ ] Títulos muy largos se truncan con ellipsis (...)
- [ ] Fechas futuras se muestran correctamente

### Acciones
- [ ] No se puede enviar feedback sin comentarios
- [ ] Modal se cierra con click fuera (en overlay)
- [ ] Modal se cierra con ESC
- [ ] Tabs deshabilitadas no son clickeables

### Performance
- [ ] Lista de documentos carga en menos de 2 segundos
- [ ] Detalle de documento carga en menos de 2 segundos
- [ ] Cambiar de tab es instantáneo
- [ ] No hay lag al escribir en textareas

---

## ❌ ERRORES A BUSCAR

### Consola del Navegador (F12)
- [ ] No hay errores en rojo
- [ ] No hay warnings críticos
- [ ] No hay "Failed to fetch" o errores de API

### Consola del Backend
- [ ] No hay errores al hacer requests
- [ ] No hay stack traces
- [ ] Logs muestran requests exitosos (200)

### Visual
- [ ] No hay layouts rotos
- [ ] No hay scroll horizontal no deseado
- [ ] No hay texto superpuesto
- [ ] No hay elementos cortados

---

## ✅ CRITERIOS DE APROBACIÓN

La Fase 1 se considera **APROBADA** si:

- [ ] ✅ Todos los endpoints del backend funcionan
- [ ] ✅ La lista de documentos muestra datos correctos
- [ ] ✅ Los filtros funcionan sin errores
- [ ] ✅ El detalle de documento muestra toda la información
- [ ] ✅ Los 3 tabs funcionan correctamente
- [ ] ✅ El progreso muestra etapas con colores correctos
- [ ] ✅ El historial muestra versiones completas
- [ ] ✅ Las sugerencias están bien organizadas
- [ ] ✅ El modal de feedback funciona end-to-end
- [ ] ✅ No hay errores en consola
- [ ] ✅ El diseño es responsivo
- [ ] ✅ Los colores y estilos son consistentes

---

## 📸 SCREENSHOTS RECOMENDADOS

Toma screenshots de:
- [ ] Lista de documentos (vista completa)
- [ ] Detalle - Tab Progreso
- [ ] Detalle - Tab Historial (versión expandida)
- [ ] Detalle - Tab Sugerencias
- [ ] Modal de Feedback abierto
- [ ] Vista mobile de la lista

**Guardar en:** `screenshots/fase-1/`

---

## 📝 NOTAS Y OBSERVACIONES

**Bugs encontrados:**
```
1.
2.
3.
```

**Mejoras sugeridas:**
```
1.
2.
3.
```

**Comentarios adicionales:**
```



```

---

## ✍️ FIRMA DE APROBACIÓN

**Tester:** ________________________
**Fecha:** ________________________
**Resultado:** ⬜ APROBADO | ⬜ REQUIERE CAMBIOS

**Próximo paso:** Fase 2 - Integración con n8n

---

**Última actualización:** 2025-11-27
**Versión del checklist:** 1.0
