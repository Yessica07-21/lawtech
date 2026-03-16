# Instrucciones de Prueba - Nuevas Funcionalidades WAIAS

## Cómo Probar las Funcionalidades Implementadas

### Preparación

1. **Asegúrate de que el servidor esté corriendo:**
   ```bash
   cd C:/Users/USUARIO/development/insighty/waias/frontend
   npm run dev
   ```

2. **Inicia sesión en la aplicación**

---

## 1. Probar Command Palette (Búsqueda Global)

### Activación
- **Windows:** Presiona `Ctrl + K`
- **Mac:** Presiona `Cmd + K`

### Qué Probar

1. **Abrir el Command Palette:**
   - Presiona el atajo de teclado
   - Deberías ver un modal centrado con un campo de búsqueda

2. **Buscar Casos:**
   - Escribe el nombre o descripción de un caso
   - Verás resultados agrupados bajo "Casos"
   - Incluye tipo, estado y descripción

3. **Buscar Clientes:**
   - Escribe el nombre o email de un cliente
   - Verás resultados bajo "Clientes"
   - Incluye email y documento

4. **Buscar Documentos:**
   - Escribe el título de un documento
   - Verás resultados bajo "Documentos"

5. **Buscar Hechos:**
   - Escribe contenido de un hecho
   - Verás resultados bajo "Hechos"

6. **Buscar Notas:**
   - Escribe contenido de una nota
   - Verás resultados bajo "Notas"

7. **Navegación:**
   - Usa las flechas ↑ y ↓ para navegar
   - Presiona Enter para ir al resultado
   - Presiona Esc para cerrar

8. **Dark Mode:**
   - Cambia a dark mode
   - Verifica que el modal se vea bien

### Resultados Esperados
- ✅ Búsqueda instantánea con debounce
- ✅ Resultados aparecen agrupados por tipo
- ✅ Click o Enter navega al detalle
- ✅ Modal se cierra al seleccionar

---

## 2. Probar Panel de Notificaciones

### Ubicación
- Icono de **campana (Bell)** en la esquina superior derecha de la Navbar
- Entre el toggle de tema y el menú de usuario

### Qué Probar

1. **Abrir el Panel:**
   - Click en el icono de campana
   - Deberías ver un panel dropdown con notificaciones

2. **Badge de Contador:**
   - Si hay notificaciones no leídas, verás un badge rojo con el número
   - Máximo muestra "9+" para números mayores

3. **Filtros de Tiempo:**
   - Click en "24h" para últimas 24 horas
   - Click en "7 días" para última semana
   - Click en "30 días" para último mes
   - Click en "Todas" para ver todas

4. **Tipos de Notificaciones:**
   - **Azul:** Nuevos hechos agregados
   - **Amarillo:** Nuevas notas creadas
   - **Verde:** Nuevos documentos agregados

5. **Interacción:**
   - Click en una notificación para ir al caso
   - Las notificaciones tienen un punto azul si no están leídas
   - Click en "Marcar todas como leídas" para marcarlas

6. **Auto-refresh:**
   - Deja el panel abierto por 30 segundos
   - Las notificaciones se actualizarán automáticamente

7. **Dark Mode:**
   - Cambia a dark mode
   - Verifica colores y contraste

### Resultados Esperados
- ✅ Panel se abre/cierra correctamente
- ✅ Badge muestra número correcto
- ✅ Notificaciones se filtran por fecha
- ✅ Click navega al caso correcto
- ✅ Auto-refresh funciona

---

## 3. Probar Vista Kanban de Casos

### Ubicación
- **Sidebar:** Click en "Tablero Kanban" (nuevo elemento)
- **URL:** `/cases/board`

### Qué Probar

1. **Navegación:**
   - Click en "Tablero Kanban" en el sidebar
   - Deberías ver 4 columnas

2. **Columnas del Tablero:**
   - **Intake (Gris):** Casos nuevos
   - **En Proceso (Azul):** Casos en trabajo
   - **En Revisión (Amarillo):** Casos en revisión
   - **Cerrado (Verde):** Casos finalizados

3. **Tarjetas de Caso:**
   Cada tarjeta muestra:
   - Badge de tipo de caso con color
   - Título del caso
   - Descripción (máx 2 líneas)
   - Icono de cliente y nombre
   - Fecha de creación

4. **Drag & Drop:**
   - **Hover:** Sobre una tarjeta, verás el ícono de drag (≡)
   - **Arrastrar:** Click y mantén sobre el ícono o la tarjeta
   - **Soltar:** Arrastra a otra columna y suelta
   - **Resultado:** El caso cambia de estado
   - **Feedback:** Toast notification confirma el cambio
   - **Backend:** El estado se actualiza en la base de datos

5. **Filtros:**
   - **Por Tipo:** Selecciona "Tutela", "Derecho de Petición", etc.
   - **Por Cliente:** Selecciona un cliente específico
   - Las tarjetas se filtran en tiempo real

6. **Contador de Casos:**
   - Cada columna muestra el número de casos
   - Se actualiza al filtrar

7. **Vista Lista:**
   - Click en "Vista Lista" (botón superior derecho)
   - Navega a `/cases` (vista tradicional)

8. **Click en Tarjeta:**
   - Click en cualquier tarjeta (fuera del drag handle)
   - Navega al detalle del caso

9. **Responsive:**
   - Reduce el ancho de la ventana
   - En mobile: 1 columna
   - En tablet: 2 columnas
   - En desktop: 4 columnas

10. **Dark Mode:**
    - Cambia a dark mode
    - Verifica colores de columnas, tarjetas y badges

### Resultados Esperados
- ✅ 4 columnas visibles con colores distintos
- ✅ Tarjetas muestran información completa
- ✅ Drag & drop funciona suavemente
- ✅ Estado se actualiza en backend
- ✅ Filtros funcionan correctamente
- ✅ Responsive en diferentes tamaños
- ✅ Toast notifications aparecen

---

## Flujo de Prueba Completo

### Escenario 1: Gestión de Casos con Kanban
1. Navega a "Tablero Kanban"
2. Filtra por tipo "Tutela"
3. Arrastra un caso de "Intake" a "En Proceso"
4. Verifica que aparece el toast de confirmación
5. Refresca la página y verifica que el cambio persiste

### Escenario 2: Búsqueda Rápida
1. Presiona `Ctrl+K` / `Cmd+K`
2. Escribe el nombre de un cliente
3. Selecciona el resultado con Enter
4. Verifica que navegas al detalle del cliente

### Escenario 3: Monitoreo de Actividad
1. Abre el panel de notificaciones
2. Filtra por "24h"
3. Click en una notificación de "Hecho agregado"
4. Verifica que navegas al caso correcto
5. La notificación se marca como leída

---

## Checklist de Validación

### Command Palette
- [ ] Se abre con `Ctrl+K` / `Cmd+K`
- [ ] Búsqueda en casos funciona
- [ ] Búsqueda en clientes funciona
- [ ] Búsqueda en documentos funciona
- [ ] Búsqueda en hechos funciona
- [ ] Búsqueda en notas funciona
- [ ] Navegación con teclado funciona
- [ ] Click/Enter navega correctamente
- [ ] Se ve bien en dark mode

### Notificaciones
- [ ] Panel se abre desde navbar
- [ ] Badge muestra contador correcto
- [ ] Filtros de tiempo funcionan
- [ ] Notificaciones agrupadas por tipo
- [ ] Click navega al caso
- [ ] Marcar como leída funciona
- [ ] Auto-refresh cada 30s funciona
- [ ] Se ve bien en dark mode

### Kanban Board
- [ ] 4 columnas visibles con colores
- [ ] Tarjetas muestran info completa
- [ ] Drag handle visible al hover
- [ ] Drag & drop funciona
- [ ] Estado se actualiza en backend
- [ ] Toast confirma cambios
- [ ] Filtro por tipo funciona
- [ ] Filtro por cliente funciona
- [ ] Contador de casos correcto
- [ ] Toggle a vista lista funciona
- [ ] Click en tarjeta navega
- [ ] Responsive en diferentes tamaños
- [ ] Se ve bien en dark mode

---

## Problemas Comunes y Soluciones

### Command Palette no se abre
- **Solución:** Verifica que estás en una página autenticada
- **Solución:** Prueba haciendo click en otra área primero

### Notificaciones vacías
- **Solución:** Asegúrate de tener casos, hechos, notas o documentos creados
- **Solución:** Ajusta el filtro de tiempo a "Todas"

### Drag & Drop no funciona en Kanban
- **Solución:** Asegúrate de arrastrar desde el handle (≡) o la tarjeta completa
- **Solución:** Espera a que la página cargue completamente
- **Solución:** Verifica que hay casos en la columna

### Toast no aparece
- **Solución:** Verifica que Sonner está instalado
- **Solución:** Mira la consola del navegador para errores

---

## Reportar Problemas

Si encuentras algún problema:
1. Abre la consola del navegador (F12)
2. Anota el mensaje de error
3. Describe los pasos para reproducir
4. Toma un screenshot si es posible

---

## Notas Finales

- Todas las funcionalidades son **responsive**
- Todo funciona en **dark mode**
- Los cambios en Kanban **persisten en backend**
- Las notificaciones se **auto-actualizan**
- El Command Palette es **accesible desde cualquier página**

¡Disfruta las nuevas funcionalidades de WAIAS! 🎉
