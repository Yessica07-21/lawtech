# Webhook n8n Mejorado - Análisis de Documentos

## Descripción General

Este documento describe la configuración actualizada del webhook n8n que incluye análisis detallado del documento generado, con estado, recomendaciones y acciones disponibles.

## Endpoint del Webhook

**URL:** `POST /api/v1/notifications/webhook/n8n`

**Tipo:** Endpoint público (no requiere autenticación)

## Configuración en n8n - HTTP Request Node

### Método y URL
- **Method:** POST
- **URL:** `https://58jz5j7q-3000.use2.devtunnels.ms/api/v1/notifications/webhook/n8n`
- **Send Body:** true
- **Specify Body:** json

**Nota:** La URL completa incluye `/api/v1/notifications/webhook/n8n` después de tu dominio del túnel.

### Payload Completo (JSON Body)

```json
{
  "documentId": "{{ $('receive_documentId').item.json.body.documentId }}",
  "documentType": "{{ $('receive_documentId').item.json.body.documentType }}",
  "documentUrl": "https://docs.google.com/document/d/{{ $('receive_documentId').item.json.body.documentId }}/edit",
  "status": "completed",
  "estado": "{{ $json.ESTADO_DOCUMENTO }}",
  "riesgo": "{{ $json.RIESGO_JURIDICO }}",
  "observacionesGenerales": "{{ $json.OBSERVACIONES_GENERALES }}",
  "hallazgos": {{ JSON.stringify($json.HALLAZGOS) }},
  "camposFaltantes": {{ JSON.stringify($json.CAMPOS_FALTANTES) }},
  "variablesNoReemplazadas": {{ JSON.stringify($json.VARIABLES_NO_REEMPLAZADAS) }},
  "accionesDisponibles": {{ JSON.stringify($json.accionesDisponibles) }}
}
```

## Campos del Payload

### Campos Requeridos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `documentId` | string (UUID) | ID del documento en Google Docs |
| `documentType` | string | Tipo de documento (tutela, derecho_peticion, etc.) |
| `documentUrl` | string (URL) | URL completa del documento en Google Docs |
| `status` | string | Estado del proceso: "completed" o "failed" |

### Campos del Análisis de Documento

| Campo | Tipo | Valores | Descripción |
|-------|------|---------|-------------|
| `estado` | enum | `APTO`, `APTO_CON_OBSERVACIONES`, `NO_APTO` | Estado de aprobación del documento |
| `riesgo` | string | - | Nivel de riesgo jurídico identificado |
| `observacionesGenerales` | string | - | Comentarios generales sobre el documento |
| `hallazgos` | array | - | Lista de hallazgos encontrados en el análisis |
| `camposFaltantes` | array | - | Lista de campos que faltan por completar |
| `variablesNoReemplazadas` | array | - | Variables de plantilla no reemplazadas |
| `accionesDisponibles` | array | - | Acciones que el usuario puede realizar |

### Estructura de Hallazgos

Cada elemento en el array `hallazgos` debe tener la siguiente estructura:

```json
{
  "seccion": "Nombre de la sección (opcional)",
  "descripcion": "Descripción del hallazgo",
  "severidad": "alta|media|baja (opcional)",
  "recomendacion": "Recomendación para corregir (opcional)"
}
```

## Estados del Documento

### APTO
- El documento está completamente correcto
- No requiere correcciones
- **Botones mostrados:** Solo "Ver Documento"

### APTO_CON_OBSERVACIONES
- El documento tiene observaciones menores
- Se recomienda revisión manual
- **Botones mostrados:** "Corregir Manualmente" + "Ver Documento"

### NO_APTO
- El documento tiene errores críticos
- Requiere corrección inmediata
- **Botones mostrados:** Solo "Ver Documento"

## Ejemplo Completo de Payload

### Documento APTO_CON_OBSERVACIONES

```json
{
  "documentId": "1a2b3c4d5e6f7g8h9i0j",
  "documentType": "tutela",
  "documentUrl": "https://docs.google.com/document/d/1a2b3c4d5e6f7g8h9i0j/edit",
  "status": "completed",
  "estado": "APTO_CON_OBSERVACIONES",
  "riesgo": "MEDIO",
  "observacionesGenerales": "El documento está bien estructurado pero requiere verificación de algunos datos específicos antes de su presentación.",
  "hallazgos": [
    {
      "seccion": "Datos del Accionante",
      "descripcion": "Falta el número de teléfono del accionante",
      "severidad": "media",
      "recomendacion": "Agregar número de contacto telefónico"
    },
    {
      "seccion": "Hechos",
      "descripcion": "Se recomienda agregar fechas específicas en el relato cronológico",
      "severidad": "baja",
      "recomendacion": "Incluir fechas exactas de los eventos mencionados"
    }
  ],
  "camposFaltantes": [
    "Teléfono del accionante",
    "Dirección de notificación electrónica"
  ],
  "variablesNoReemplazadas": [
    "{{TELEFONO_CONTACTO}}",
    "{{EMAIL_NOTIFICACIONES}}"
  ],
  "accionesDisponibles": [
    "corregir_manualmente",
    "ver_documento",
    "regenerar_seccion"
  ]
}
```

### Documento APTO

```json
{
  "documentId": "9z8y7x6w5v4u3t2s1r0q",
  "documentType": "derecho_peticion",
  "documentUrl": "https://docs.google.com/document/d/9z8y7x6w5v4u3t2s1r0q/edit",
  "status": "completed",
  "estado": "APTO",
  "riesgo": "BAJO",
  "observacionesGenerales": "El documento cumple con todos los requisitos legales y está listo para su presentación.",
  "hallazgos": [],
  "camposFaltantes": [],
  "variablesNoReemplazadas": [],
  "accionesDisponibles": [
    "ver_documento",
    "descargar_pdf"
  ]
}
```

### Documento NO_APTO

```json
{
  "documentId": "p9o8i7u6y5t4r3e2w1q0",
  "documentType": "tutela",
  "documentUrl": "https://docs.google.com/document/d/p9o8i7u6y5t4r3e2w1q0/edit",
  "status": "completed",
  "estado": "NO_APTO",
  "riesgo": "ALTO",
  "observacionesGenerales": "El documento presenta errores críticos que impiden su presentación. Requiere corrección inmediata.",
  "hallazgos": [
    {
      "seccion": "Competencia",
      "descripcion": "No se identifica el juez competente para conocer la acción",
      "severidad": "alta",
      "recomendacion": "Determinar y especificar el juez competente según el territorio"
    },
    {
      "seccion": "Derechos Fundamentales",
      "descripcion": "No se especifican claramente los derechos fundamentales vulnerados",
      "severidad": "alta",
      "recomendacion": "Identificar y enumerar explícitamente los derechos vulnerados"
    }
  ],
  "camposFaltantes": [
    "Juez competente",
    "Derechos fundamentales vulnerados",
    "Fundamentos constitucionales"
  ],
  "variablesNoReemplazadas": [
    "{{JUEZ_COMPETENTE}}",
    "{{DERECHOS_VULNERADOS}}",
    "{{ARTICULOS_CONSTITUCION}}"
  ],
  "accionesDisponibles": [
    "regenerar_documento",
    "ver_documento"
  ]
}
```

## Respuesta del Endpoint

### Éxito (200 OK)
```json
{
  "success": true,
  "message": "Notification created successfully"
}
```

### Error (400 Bad Request)
```json
{
  "success": false,
  "message": "Validation error or missing required fields"
}
```

## Experiencia del Usuario en el Frontend

### Cuando llega la notificación:

1. **Toast Notification:**
   - Aparece un toast con el título y mensaje
   - Muestra botón de acción "Ver documento"

2. **Panel de Notificaciones:**
   - Se incrementa el contador de notificaciones
   - Al hacer clic en la notificación se abre un modal con detalles

3. **Modal de Detalles (si tiene estado):**
   - **Estado del documento** con badge de color:
     - Verde para APTO
     - Amarillo para APTO_CON_OBSERVACIONES
     - Rojo para NO_APTO
   - **Riesgo jurídico** identificado
   - **Observaciones generales**
   - **Hallazgos** agrupados con severidad
   - **Campos faltantes** como badges
   - **Variables no reemplazadas** como badges rojos
   - **Botones de acción dinámicos:**
     - Si estado es APTO_CON_OBSERVACIONES: "Corregir Manualmente"
     - Siempre: "Ver Documento"

## Flujo Completo

```
[Usuario solicita documento]
    ↓
[Backend recibe solicitud]
    ↓
[n8n procesa y analiza documento]
    ↓
[n8n genera análisis completo]
    ↓
[n8n envía webhook con análisis]
    ↓
[Backend crea notificación con metadata]
    ↓
[Backend emite SSE a cliente conectado]
    ↓
[Frontend muestra toast y actualiza panel]
    ↓
[Usuario hace clic en notificación]
    ↓
[Se abre modal con análisis detallado]
    ↓
[Usuario toma acción según el estado]
```

## Testing

### Verificar conectividad

Primero verifica que el endpoint esté accesible:

```bash
curl https://58jz5j7q-3000.use2.devtunnels.ms/api/v1/notifications/webhook/n8n
```

### Probar con un payload completo

Puedes probar el endpoint con curl:

```bash
curl -X POST https://58jz5j7q-3000.use2.devtunnels.ms/api/v1/notifications/webhook/n8n \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-doc-id",
    "documentType": "tutela",
    "documentUrl": "https://docs.google.com/document/d/test-doc-id/edit",
    "status": "completed",
    "estado": "APTO_CON_OBSERVACIONES",
    "riesgo": "MEDIO",
    "observacionesGenerales": "Documento requiere revisión menor",
    "hallazgos": [
      {
        "seccion": "Datos",
        "descripcion": "Falta teléfono",
        "severidad": "media",
        "recomendacion": "Agregar número de contacto"
      }
    ],
    "camposFaltantes": ["Teléfono"],
    "variablesNoReemplazadas": ["{{TELEFONO}}"],
    "accionesDisponibles": ["corregir_manualmente", "ver_documento"]
  }'
```

## Notas Importantes

1. El campo `caseId` es opcional si se proporciona `documentId`, ya que el backend puede obtenerlo de la base de datos
2. Todos los campos de análisis son opcionales, pero se recomienda enviarlos para una mejor experiencia de usuario
3. Los arrays pueden estar vacíos pero no deberían ser null
4. El campo `estado` es el que determina qué botones se mostrarán en la UI

## Archivos Modificados

### Backend:
- `backend/src/notifications/dto/n8n-webhook.dto.ts` - DTO actualizado con nuevos campos
- `backend/src/notifications/notifications.controller.ts` - Manejo del nuevo payload

### Frontend:
- `frontend/lib/types/index.ts` - Tipos TypeScript para notificaciones
- `frontend/lib/api/notifications.ts` - Import de tipos compartidos
- `frontend/components/notifications/NotificationPanel.tsx` - UI mejorada con modal de detalles
