# 📁 Implementación de Sistema de Upload a S3

Sistema completo de carga de archivos a AWS S3 con versionado, metadata y webhooks para n8n.

---

## 📦 Dependencias Ya Instaladas

```bash
npm install @aws-sdk/client-s3 @aws-sdk/lib-storage multer @types/multer uuid @aws-sdk/s3-request-presigner axios
```

---

## 🗂️ Archivos a Crear/Modificar

### 1. **`src/common/services/s3.service.ts`** ✅ YA CREADO

Servicio principal para interactuar con AWS S3.

---

### 2. **`src/case-files/dto/upload-file.dto.ts`** ✅ YA CREADO

DTO para validar datos de upload.

---

### 3. **`src/case-files/case-files.service.ts`** (MODIFICAR)

Agregar método `uploadFile`:

```typescript
import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../common/services/s3.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CreateCaseFileDto } from './dto/create-case-file.dto';
import { UpdateCaseFileDto } from './dto/update-case-file.dto';
import { UploadFileDto } from './dto/upload-file.dto';

@Injectable()
export class CaseFilesService {
  private readonly logger = new Logger(CaseFilesService.name);

  constructor(
    private prisma: PrismaService,
    private s3Service: S3Service,
    private configService: ConfigService,
  ) {}

  /**
   * Upload file to S3 and create CaseFile record
   */
  async uploadFile(
    file: Express.Multer.File,
    dto: UploadFileDto,
  ) {
    try {
      this.logger.log(`Uploading file for case ${dto.caseId}: ${file.originalname}`);

      // Verificar que el caso existe
      const caseExists = await this.prisma.case.findUnique({
        where: { id: dto.caseId },
      });

      if (!caseExists) {
        throw new NotFoundException(`Case with ID ${dto.caseId} not found`);
      }

      // Determinar la carpeta según el tipo de archivo
      const folder = this.s3Service.getCaseFolder(dto.caseId, dto.fileType);

      // Si es una nueva versión, generar filename versionado
      let filename = file.originalname;
      let version = 1;

      if (dto.relatedFileId) {
        const relatedFile = await this.prisma.caseFile.findUnique({
          where: { id: dto.relatedFileId },
        });

        if (relatedFile) {
          const existingVersion = (relatedFile.metadata as any)?.version || 1;
          version = existingVersion + 1;
          filename = this.s3Service.generateVersionedFilename(
            file.originalname,
            version,
          );
        }
      }

      // Upload a S3
      const uploadResult = await this.s3Service.uploadFile(file, {
        folder,
        filename,
        contentType: file.mimetype,
        metadata: {
          caseId: dto.caseId,
          fileType: dto.fileType,
          kind: dto.kind,
          version: version.toString(),
          ...(dto.metadata || {}),
        },
      });

      // Crear registro en base de datos
      const caseFile = await this.prisma.caseFile.create({
        data: {
          caseId: dto.caseId,
          kind: dto.kind,
          fileType: dto.fileType,
          fileUrl: uploadResult.url,
          originalName: file.originalname,
          metadata: {
            size: uploadResult.size,
            contentType: uploadResult.contentType,
            s3Key: uploadResult.key,
            s3Bucket: uploadResult.bucket,
            s3Etag: uploadResult.etag,
            version,
            uploadedAt: new Date().toISOString(),
            description: dto.description,
            relatedFileId: dto.relatedFileId,
            ...(dto.metadata || {}),
          },
        },
        include: {
          case: {
            select: {
              id: true,
              title: true,
              caseType: true,
            },
          },
        },
      });

      this.logger.log(`File uploaded successfully: ${caseFile.id}`);

      // Trigger webhook to n8n if configured
      await this.triggerN8nWebhook(caseFile);

      return {
        success: true,
        data: caseFile,
        upload: {
          url: uploadResult.url,
          key: uploadResult.key,
          size: uploadResult.size,
        },
      };
    } catch (error) {
      this.logger.error(`Error uploading file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Upload multiple files at once
   */
  async uploadMultipleFiles(
    files: Express.Multer.File[],
    dto: UploadFileDto,
  ) {
    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        const result = await this.uploadFile(file, dto);
        results.push(result);
      } catch (error) {
        errors.push({
          filename: file.originalname,
          error: error.message,
        });
      }
    }

    return {
      success: errors.length === 0,
      uploaded: results.length,
      failed: errors.length,
      results,
      errors,
    };
  }

  /**
   * Trigger n8n webhook when file is uploaded
   */
  private async triggerN8nWebhook(caseFile: any): Promise<void> {
    try {
      const n8nWebhookUrl = this.configService.get<string>('N8N_WEBHOOK_URL');

      if (!n8nWebhookUrl) {
        this.logger.warn('N8N_WEBHOOK_URL not configured, skipping webhook trigger');
        return;
      }

      this.logger.log(`Triggering n8n webhook for file: ${caseFile.id}`);

      const payload = {
        event: 'file.uploaded',
        timestamp: new Date().toISOString(),
        data: {
          fileId: caseFile.id,
          caseId: caseFile.caseId,
          fileType: caseFile.fileType,
          kind: caseFile.kind,
          fileUrl: caseFile.fileUrl,
          originalName: caseFile.originalName,
          metadata: caseFile.metadata,
          case: caseFile.case,
        },
      };

      // Fire and forget - no esperar respuesta
      axios
        .post(n8nWebhookUrl, payload, {
          headers: {
            'Content-Type': 'application/json',
            'X-Source': 'waias-backend',
          },
          timeout: 5000,
        })
        .then(() => {
          this.logger.log(`n8n webhook triggered successfully for file: ${caseFile.id}`);
        })
        .catch((error) => {
          this.logger.error(`Error triggering n8n webhook: ${error.message}`);
        });
    } catch (error) {
      this.logger.error(`Error in triggerN8nWebhook: ${error.message}`);
      // No lanzar error para no afectar el upload principal
    }
  }

  // ... (mantener los métodos existentes: create, findAll, findOne, update, remove)
}
```

---

### 4. **`src/case-files/case-files.controller.ts`** (MODIFICAR)

Agregar endpoints de upload:

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CaseFilesService } from './case-files.service';
import { CreateCaseFileDto } from './dto/create-case-file.dto';
import { UpdateCaseFileDto } from './dto/update-case-file.dto';
import { UploadFileDto } from './dto/upload-file.dto';

@ApiTags('case-files')
@Controller('case-files')
export class CaseFilesController {
  constructor(private readonly caseFilesService: CaseFilesService) {}

  /**
   * Upload single file
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Subir un archivo a S3 y asociarlo a un caso' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        caseId: { type: 'string', format: 'uuid' },
        kind: { type: 'string', enum: ['input', 'artifact'] },
        fileType: {
          type: 'string',
          enum: [
            'pdf',
            'audio',
            'imagen',
            'video',
            'transcription',
            'ocr',
            'resumen',
            'document',
            'other',
          ],
        },
        description: { type: 'string', required: false },
        metadata: { type: 'object', required: false },
        version: { type: 'string', required: false },
        relatedFileId: { type: 'string', format: 'uuid', required: false },
      },
      required: ['file', 'caseId', 'kind', 'fileType'],
    },
  })
  @ApiResponse({ status: 201, description: 'Archivo subido exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o archivo no proporcionado' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return this.caseFilesService.uploadFile(file, uploadFileDto);
  }

  /**
   * Upload multiple files
   */
  @Post('upload/multiple')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Subir múltiples archivos a S3' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        caseId: { type: 'string', format: 'uuid' },
        kind: { type: 'string', enum: ['input', 'artifact'] },
        fileType: {
          type: 'string',
          enum: [
            'pdf',
            'audio',
            'imagen',
            'video',
            'transcription',
            'ocr',
            'resumen',
            'document',
            'other',
          ],
        },
        description: { type: 'string', required: false },
        metadata: { type: 'object', required: false },
      },
      required: ['files', 'caseId', 'kind', 'fileType'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Archivos subidos (puede incluir errores parciales)',
  })
  @UseInterceptors(FilesInterceptor('files', 10)) // Máximo 10 archivos
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadFileDto: UploadFileDto,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return this.caseFilesService.uploadMultipleFiles(files, uploadFileDto);
  }

  // ... (mantener endpoints existentes)
}
```

---

### 5. **`src/case-files/case-files.module.ts`** (MODIFICAR)

Agregar S3Service como provider:

```typescript
import { Module } from '@nestjs/common';
import { CaseFilesService } from './case-files.service';
import { CaseFilesController } from './case-files.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { S3Service } from '../common/services/s3.service';

@Module({
  imports: [PrismaModule],
  controllers: [CaseFilesController],
  providers: [CaseFilesService, S3Service],
  exports: [CaseFilesService],
})
export class CaseFilesModule {}
```

---

### 6. **`.env`** (ACTUALIZAR)

Agregar configuración de n8n:

```env
# Variables existentes...

# n8n Webhook Configuration
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/waias-file-upload
```

---

## 🔗 Webhooks para n8n

### Payload Enviado a n8n

Cuando se sube un archivo, se envía automáticamente un webhook a n8n:

```json
{
  "event": "file.uploaded",
  "timestamp": "2025-11-26T20:30:00.000Z",
  "data": {
    "fileId": "uuid-del-archivo",
    "caseId": "uuid-del-caso",
    "fileType": "pdf",
    "kind": "input",
    "fileUrl": "https://waias-documents.s3.us-east-1.amazonaws.com/cases/...",
    "originalName": "documento.pdf",
    "metadata": {
      "size": 1024000,
      "contentType": "application/pdf",
      "s3Key": "cases/case-id/pdf/file.pdf",
      "version": 1,
      "uploadedAt": "2025-11-26T20:30:00.000Z"
    },
    "case": {
      "id": "uuid-del-caso",
      "title": "Título del caso",
      "caseType": "tutela"
    }
  }
}
```

### Tipos de Archivos Soportados

| `fileType` | Descripción | Uso |
|------------|-------------|-----|
| `pdf` | Documentos PDF | Contratos, demandas, sentencias |
| `audio` | Archivos de audio | Grabaciones de reuniones, llamadas |
| `imagen` | Imágenes | Fotos, evidencias visuales |
| `video` | Videos | Grabaciones de audiencias |
| `transcription` | Transcripciones | Resultado de transcribir audios |
| `ocr` | Texto extraído por OCR | Resultado de procesar PDFs |
| `resumen` | Resúmenes generados | Resúmenes de IA |
| `document` | Documentos generados | Borradores creados por IA |
| `other` | Otros | Archivos misceláneos |

---

## 📝 Ejemplos de Uso

### 1. Upload Single File (cURL)

```bash
curl -X POST http://localhost:3000/api/v1/case-files/upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/documento.pdf" \
  -F "caseId=uuid-del-caso" \
  -F "kind=input" \
  -F "fileType=pdf" \
  -F "description=Contrato de arrendamiento original"
```

### 2. Upload Multiple Files

```bash
curl -X POST http://localhost:3000/api/v1/case-files/upload/multiple \
  -H "Content-Type: multipart/form-data" \
  -F "files=@/path/to/doc1.pdf" \
  -F "files=@/path/to/doc2.pdf" \
  -F "caseId=uuid-del-caso" \
  -F "kind=input" \
  -F "fileType=pdf"
```

### 3. Upload New Version

```bash
curl -X POST http://localhost:3000/api/v1/case-files/upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/documento_v2.pdf" \
  -F "caseId=uuid-del-caso" \
  -F "kind=artifact" \
  -F "fileType=document" \
  -F "relatedFileId=uuid-del-archivo-original"
```

---

## 🎯 Flujo Completo

```
1. Usuario sube archivo desde Frontend
   ↓
2. Frontend hace POST /api/v1/case-files/upload
   ↓
3. Backend valida datos y caso existe
   ↓
4. S3Service sube archivo a AWS S3
   ↓
5. Se crea registro en tabla case_files
   ↓
6. Se dispara webhook a n8n automáticamente
   ↓
7. n8n recibe webhook y ejecuta workflow
   ↓
8. n8n procesa archivo (transcripción, OCR, etc.)
   ↓
9. n8n puede hacer callback a Waias con resultados
   ↓
10. Frontend recibe confirmación de upload
```

---

## ✅ Checklist de Implementación

- [x] Instalar dependencias AWS SDK
- [x] Crear S3Service
- [x] Crear UploadFileDto
- [ ] Modificar CaseFilesService (agregar uploadFile)
- [ ] Modificar CaseFilesController (agregar endpoints upload)
- [ ] Modificar CaseFilesModule (agregar S3Service)
- [ ] Actualizar .env con N8N_WEBHOOK_URL
- [ ] Probar upload single file
- [ ] Probar upload multiple files
- [ ] Verificar webhook a n8n
- [ ] Integrar en frontend

---

## 🚀 Próximos Pasos

1. **Implementar cambios en archivos indicados**
2. **Probar endpoints con Postman**
3. **Configurar webhook de n8n**
4. **Integrar componente de upload en frontend (drag & drop)**
5. **Agregar indicadores de progreso**

---

## 📚 Documentación Adicional

- [AWS SDK S3 Documentation](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/clients/client-s3/)
- [Multer Documentation](https://github.com/expressjs/multer)
- [n8n Webhook Documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)

---

**Implementado por**: Claude Code
**Fecha**: 26 de Noviembre de 2025
**Versión**: 1.0.0
