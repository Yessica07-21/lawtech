import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../common/services/s3.service';
import { CreateCaseFileDto } from './dto/create-case-file.dto';
import { UpdateCaseFileDto } from './dto/update-case-file.dto';
import { UploadFileDto } from './dto/upload-file.dto';
import axios from 'axios';

@Injectable()
export class CaseFilesService {
  private readonly logger = new Logger(CaseFilesService.name);

  constructor(
    private prisma: PrismaService,
    private s3Service: S3Service,
    private configService: ConfigService,
  ) {}

  async create(createCaseFileDto: CreateCaseFileDto) {
    return this.prisma.caseFile.create({
      data: createCaseFileDto,
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.caseFile.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findByCaseId(caseId: string) {
    return this.prisma.caseFile.findMany({
      where: { caseId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const caseFile = await this.prisma.caseFile.findUnique({
      where: { id },
      include: {
        case: true,
      },
    });

    if (!caseFile) {
      throw new NotFoundException(`Archivo con ID ${id} no encontrado`);
    }

    return caseFile;
  }

  async update(id: string, updateCaseFileDto: UpdateCaseFileDto) {
    await this.findOne(id);

    return this.prisma.caseFile.update({
      where: { id },
      data: updateCaseFileDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.caseFile.delete({
      where: { id },
    });
  }

  /**
   * Upload file to S3 and create CaseFile record
   */
  async uploadFile(file: Express.Multer.File, dto: UploadFileDto) {
    try {
      this.logger.log(
        `Uploading file for case ${dto.caseId}: ${file.originalname}`,
      );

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
  async uploadMultipleFiles(files: Express.Multer.File[], dto: UploadFileDto) {
    const results: any[] = [];
    const errors: { filename: string; error: string }[] = [];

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
        this.logger.warn(
          'N8N_WEBHOOK_URL not configured, skipping webhook trigger',
        );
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
          this.logger.log(
            `n8n webhook triggered successfully for file: ${caseFile.id}`,
          );
        })
        .catch((error) => {
          this.logger.error(`Error triggering n8n webhook: ${error.message}`);
        });
    } catch (error) {
      this.logger.error(`Error in triggerN8nWebhook: ${error.message}`);
      // No lanzar error para no afectar el upload principal
    }
  }
}
