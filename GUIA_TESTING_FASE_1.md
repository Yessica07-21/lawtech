# 🧪 Guía de Testing - Fase 1

## Verificación Rápida de Implementación

### ✅ Checklist Pre-Testing

Antes de comenzar, verifica que:
- [ ] Backend esté compilando sin errores (`npm run build` en backend/)
- [ ] Frontend esté compilando sin errores (`npm run build` en frontend/)
- [ ] Base de datos tenga los datos de seed cargados
- [ ] Variables de entorno estén configuradas

---

## 🚀 Iniciar Servicios

### 1. Backend
```bash
cd backend
npm run start:dev
```
**Verificar:** Backend corriendo en `http://localhost:3000`

### 2. Frontend
```bash
cd frontend
npm run dev
```
**Verificar:** Frontend corriendo en `http://localhost:3000` (o el puerto asignado)

---

## 📋 Plan de Testing Manual

### Test 1: Endpoints de Backend

#### Probar obtener documentos de un caso:
```bash
# Obtener un caseId de la base de datos (usar uno de los casos del seed)
curl http://localhost:3000/api/documents/case/{caseId}
```

**Resultado esperado:**
```json
[
  {
    "id": "...",
    "title": "Acción de Tutela - Derecho a la Salud",
    "status": "borrador",
    "documentType": "tutela",
    "versions": [...],
    "_count": { "versions": 2 }
  }
]
```

#### Probar progreso de documento:
```bash
curl http://localhost:3000/api/documents/{documentId}/progress
```

**Resultado esperado:**
```json
{
  "documentId": "...",
  "documentType": "tutela",
  "currentStage": "redaccion_inicial",
  "completedStages": ["recopilacion_hechos"],
  "pendingStages": [...],
  "progressPercentage": 14,
  "totalVersions": 2,
  "isComplete": false,
  "allStages": [...]
}
```

---

### Test 2: Página de Lista de Documentos

1. **Navegar a:** `/cases/{caseId}/documents`

2. **Verificar que se muestra:**
   - [ ] Header con título "Documentos del Caso"
   - [ ] Botón "Nuevo Documento"
   - [ ] 4 Cards de estadísticas:
     - Total de Documentos
     - Borradores
     - En Revisión
     - Finalizados
   - [ ] Tabs de filtros:
     - Todos
     - Borradores
     - En Revisión
     - Finalizados

3. **Probar filtros:**
   - [ ] Click en cada tab
   - [ ] Verificar que los documentos se filtran correctamente
   - [ ] Verificar que los contadores son correctos

4. **Probar cards de documentos:**
   - [ ] Cada card muestra:
     - Icono de documento
     - Badge de tipo (Tutela, Derecho de Petición, etc.)
     - Título del documento
     - Badge de estado con color apropiado
     - Número de versiones
     - Info de última versión
     - Fechas de creación/actualización
     - Botón "Ver Progreso y Versiones"
   - [ ] Menú de 3 puntos funciona
   - [ ] Hover effect en el card

5. **Estado vacío:**
   - [ ] Si no hay documentos, se muestra mensaje apropiado
   - [ ] Botón "Crear Documento" aparece

---

### Test 3: Página de Detalle de Documento

1. **Navegar a:** `/cases/{caseId}/documents/{documentId}`

2. **Verificar Header:**
   - [ ] Botón "Volver" funciona
   - [ ] Título del documento se muestra
   - [ ] Tipo y estado visibles
   - [ ] Botón "Dar Feedback"
   - [ ] Botón "Generar Documento" o "Regenerar"

3. **Verificar Info Cards:**
   - [ ] Versiones Totales (número correcto)
   - [ ] Progreso (porcentaje correcto)
   - [ ] Etapa Actual (texto legible)

4. **Tab: Progreso**
   - [ ] Barra de progreso visual
   - [ ] Porcentaje de completitud correcto
   - [ ] Lista de etapas muestra:
     - Etapas completadas (verde, icono check)
     - Etapa actual (azul, icono reloj, badge "Actual")
     - Etapas pendientes (gris, icono círculo vacío)
   - [ ] Mensaje de "Siguiente Etapa" (si no está completo)
   - [ ] Mensaje de "Documento completado" (si está completo)
   - [ ] Info de última versión

5. **Tab: Historial de Versiones**
   - [ ] Título "Historial de Versiones"
   - [ ] Badge con número total de versiones
   - [ ] ScrollArea funciona si hay muchas versiones
   - [ ] Cada versión muestra:
     - Badge "Última" en la más reciente
     - Icono de Bot (AI) o User (Humano)
     - Número de versión
     - Nombre del editor (si es humano)
     - Fecha formateada en español
     - Badge "Tiene sugerencias" (si aplica)
     - Botón expandir/colapsar

6. **Versión Expandida:**
   - [ ] Información de IA (si existe):
     - Modelo usado
     - Contenido
   - [ ] Edición Humana (si existe):
     - Editor
     - Cambios realizados
     - Comentarios
     - Calificación con estrellas
   - [ ] Sugerencias (si existen):
     - Advertencias (fondo amarillo)
     - Siguientes pasos (fondo azul)
     - Sugerencias (fondo morado)
     - Fundamentos jurídicos (fondo verde)
   - [ ] Botón "Descargar esta versión"

7. **Tab: Sugerencias**
   - [ ] Solo habilitado si hay sugerencias
   - [ ] Badge de notificación si hay sugerencias
   - [ ] Accordion con secciones:
     - Advertencias
     - Siguientes Pasos
     - Sugerencias de Mejora
     - Fundamentos Jurídicos
     - Jurisprudencia Aplicable
     - Normativa Aplicable
   - [ ] Cada sección muestra contador de items
   - [ ] Colores apropiados por tipo
   - [ ] Iconos correctos
   - [ ] Jurisprudencia muestra:
     - Sentencia
     - Corte
     - Año
     - Relevancia
   - [ ] Normativa muestra:
     - Nombre
     - Artículos (badges)
     - Relevancia

---

### Test 4: Modal de Feedback

1. **Abrir modal:**
   - [ ] Click en botón "Dar Feedback"
   - [ ] Modal se abre correctamente

2. **Verificar contenido:**
   - [ ] Título "Revisar Versión X"
   - [ ] Info de la versión (generada por, paso)
   - [ ] Resumen de sugerencias del agente (si las hay):
     - Advertencias (hasta 3)
     - Siguientes pasos (hasta 3)

3. **Decisión:**
   - [ ] Botón "Aprobar Versión" (verde cuando seleccionado)
   - [ ] Botón "Requiere Cambios" (rojo cuando seleccionado)
   - [ ] Solo uno puede estar activo

4. **Calificación:**
   - [ ] 5 estrellas clickeables
   - [ ] Estrellas se llenan al hacer click
   - [ ] Texto muestra "X de 5 estrellas"

5. **Comentarios:**
   - [ ] Textarea para comentarios generales
   - [ ] Placeholder apropiado

6. **Cambios sugeridos:**
   - [ ] Solo visible si se selecciona "Requiere Cambios"
   - [ ] Textarea para cambios específicos
   - [ ] Hint text explicativo

7. **Acciones:**
   - [ ] Botón "Cancelar" cierra el modal
   - [ ] Botón "Enviar Feedback" deshabilitado si no hay comentarios
   - [ ] Al enviar, muestra toast de confirmación
   - [ ] Modal se cierra después de enviar

---

### Test 5: Responsividad

1. **Desktop (>1024px):**
   - [ ] Grid de documentos: 3 columnas
   - [ ] Stats cards: 4 columnas
   - [ ] Todo el contenido visible sin scroll horizontal

2. **Tablet (768px - 1024px):**
   - [ ] Grid de documentos: 2 columnas
   - [ ] Stats cards: 2-3 columnas
   - [ ] Navegación adaptada

3. **Mobile (<768px):**
   - [ ] Grid de documentos: 1 columna
   - [ ] Stats cards: 1 columna
   - [ ] Botones apilados verticalmente
   - [ ] Modal ocupa toda la pantalla

---

### Test 6: Interacciones y Estados

1. **Loading States:**
   - [ ] Spinner al cargar documentos
   - [ ] Spinner al cargar detalle
   - [ ] Mensaje descriptivo

2. **Empty States:**
   - [ ] Mensaje cuando no hay documentos
   - [ ] Mensaje cuando no hay versiones
   - [ ] Mensaje cuando no hay sugerencias
   - [ ] Call-to-action apropiado

3. **Error States:**
   - [ ] Mensaje si el documento no existe
   - [ ] Botón para volver
   - [ ] Toast de error en fallos de API

4. **Success States:**
   - [ ] Toast al enviar feedback
   - [ ] Toast al iniciar descarga
   - [ ] Toast al generar documento

---

## 🐛 Errores Comunes y Soluciones

### Error: "Cannot find module '@/components/ui/...'"
**Solución:** Verificar que todos los componentes de shadcn/ui estén instalados:
```bash
npx shadcn@latest add accordion badge button card dialog label progress scroll-area separator tabs textarea
```

### Error: "Module not found: Can't resolve 'date-fns'"
**Solución:**
```bash
npm install date-fns
```

### Error: Backend no responde
**Solución:**
1. Verificar que el backend esté corriendo
2. Verificar variables de entorno (.env)
3. Verificar conexión a base de datos
4. Revisar logs del backend

### Error: Documentos no cargan
**Solución:**
1. Verificar que el seed se haya ejecutado correctamente
2. Usar un caseId válido de la base de datos
3. Revisar console del navegador para errores de API
4. Verificar configuración de CORS en backend

---

## ✅ Criterios de Aceptación

La Fase 1 se considera exitosa si:

- [ ] Todos los endpoints del backend responden correctamente
- [ ] La página de lista muestra documentos con stats correctas
- [ ] Los filtros funcionan sin errores
- [ ] La página de detalle muestra toda la información
- [ ] Los 3 tabs funcionan correctamente
- [ ] El componente de progreso muestra etapas correctamente
- [ ] El historial muestra versiones con metadata completa
- [ ] Las sugerencias se organizan y muestran correctamente
- [ ] El modal de feedback funciona end-to-end
- [ ] No hay errores en consola del navegador
- [ ] No hay errores en logs del backend
- [ ] El diseño es responsivo en mobile, tablet y desktop
- [ ] Los colores y estilos son consistentes
- [ ] Los iconos son apropiados y descriptivos

---

## 📸 Screenshots Esperados

### Lista de Documentos
- Header con título y botón
- 4 cards de stats con números
- Tabs de filtros
- Grid de cards de documentos
- Cada card con info completa

### Detalle - Tab Progreso
- Barra de progreso
- Lista vertical de etapas
- Colores: verde (completadas), azul (actual), gris (pendientes)
- Info de última versión

### Detalle - Tab Historial
- Timeline de versiones
- Iconos de Bot/User
- Versiones expandibles
- Sugerencias con colores

### Detalle - Tab Sugerencias
- Accordion con secciones
- Colores diferenciados
- Contadores de items

### Modal de Feedback
- Decisión Aprobar/Rechazar
- Estrellas de calificación
- Textareas de comentarios
- Botones de acción

---

## 🎯 Siguiente Paso

Una vez completado el testing de la Fase 1, el equipo estará listo para:
- **Fase 2:** Integración con n8n para generación automática
- **Testing con datos reales:** Probar con casos y documentos reales
- **Refinamientos:** Ajustes basados en feedback del cliente

---

**Última actualización:** 2025-11-27
