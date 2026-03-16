# Integración de Webhook n8n para Notificaciones

## Descripción General

Este documento describe cómo configurar n8n para enviar notificaciones al backend cuando finalice el proceso de redacción de documentos.

## Endpoint del Webhook

**URL:** `POST /api/v1/notifications/webhook/n8n`

**Tipo:** Endpoint público (no requiere autenticación)

## Configuración en n8n

Al final de tu workflow de redacción de documentos, agrega un nodo HTTP Request con la siguiente configuración:

### Configuración del Nodo HTTP Request

**Method:** POST

**URL:** `http://localhost:3000/api/v1/notifications/webhook/n8n`
(En producción, reemplaza con la URL de tu servidor)

**Body Type:** JSON

### Payload para Documento Completado

```json
{
  "caseId": "{{$json.caseId}}",
  "documentId": "{{$json.documentId}}",
  "status": "completed",
  "documentUrl": "{{$json.documentUrl}}",
  "metadata": {
    "fileSize": "{{$json.fileSize}}",
    "processingTime": "{{$json.processingTime}}",
    "pages": "{{$json.pages}}"
  }
}
```

### Payload para Error en el Proceso

```json
{
  "caseId": "{{$json.caseId}}",
  "documentId": "{{$json.documentId}}",
  "status": "failed",
  "message": "{{$json.errorMessage}}",
  "metadata": {
    "error": "{{$json.error}}",
    "step": "{{$json.failedStep}}"
  }
}
```

## Campos Requeridos

### Para status "completed":
- `caseId` (string, UUID): ID del caso
- `documentId` (string, UUID): ID del documento generado
- `status` (string): "completed"
- `documentUrl` (string, URL): URL donde se encuentra el documento generado

### Para status "failed":
- `caseId` (string, UUID): ID del caso
- `status` (string): "failed"
- `message` (string, opcional): Mensaje de error descriptivo

## Campos Opcionales

- `metadata` (object): Información adicional sobre el proceso
  - Para documentos completados: tamaño del archivo, tiempo de procesamiento, páginas, etc.
  - Para errores: información del error, paso fallido, etc.

## Respuestas del Endpoint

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
  "message": "Unknown status or missing required fields"
}
```

## Flujo Completo

1. **Usuario solicita redacción de documento** desde el frontend
2. **Backend envía solicitud a n8n** con el caseId y archivos
3. **n8n procesa el documento** (puede tardar varios minutos)
4. **n8n finaliza el proceso:**
   - Si es exitoso: crea el documento en el backend y envía webhook con status "completed"
   - Si falla: envía webhook con status "failed"
5. **Backend recibe el webhook:**
   - Crea una notificación en la base de datos
   - Emite evento SSE a los clientes conectados
6. **Frontend recibe la notificación:**
   - Actualiza el panel de notificaciones
   - Muestra un toast al usuario
   - Incrementa el contador de notificaciones no leídas

## Ejemplo de Flujo en n8n

```
[Recibir Webhook] → [Procesar Documento] → [Subir a S3] → [Crear Document en DB]
                                                                ↓
                                                      [Enviar Notificación]
                                                                ↓
                                                   POST /notifications/webhook/n8n
```

## Testing

Puedes probar el endpoint usando curl:

### Documento Completado
```bash
curl -X POST http://localhost:3000/api/v1/notifications/webhook/n8n \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "123e4567-e89b-12d3-a456-426614174000",
    "documentId": "123e4567-e89b-12d3-a456-426614174001",
    "status": "completed",
    "documentUrl": "https://waias-documents.s3.amazonaws.com/documents/example.pdf",
    "metadata": {
      "fileSize": "1024000",
      "pages": 5
    }
  }'
```

### Error en el Proceso
```bash
curl -X POST http://localhost:3000/api/v1/notifications/webhook/n8n \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "123e4567-e89b-12d3-a456-426614174000",
    "status": "failed",
    "message": "Error al procesar el documento"
  }'
```

## Consideraciones de Seguridad

Aunque el endpoint es público (no requiere autenticación), debes:

1. **Validar la fuente del webhook** en n8n usando una API key o token secreto (opcional)
2. **Usar HTTPS** en producción
3. **Validar los datos** antes de procesarlos (ya implementado en el DTO)
4. **Monitorear el endpoint** para detectar posibles abusos

## Mejoras Futuras

- Agregar autenticación con API key para mayor seguridad
- Implementar retry logic en n8n en caso de fallo
- Agregar webhooks para otros tipos de eventos (caso actualizado, archivo subido, etc.)
