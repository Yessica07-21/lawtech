import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { DocumentsHelper } from './documents.helper';
import { DocumentMetadata } from '../common/interfaces/document-metadata.interface';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async create(createDocumentDto: CreateDocumentDto) {
    return this.prisma.document.create({
      data: createDocumentDto,
      include: {
        case: {
          select: {
            id: true,
            title: true,
            client: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.document.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        case: {
          select: {
            id: true,
            title: true,
            client: {
              select: {
                name: true,
              },
            },
          },
        },
        _count: {
          select: { versions: true },
        },
      },
    });
  }

  async findByCase(caseId: string) {
    return this.prisma.document.findMany({
      where: { caseId },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        case: {
          select: {
            id: true,
            title: true,
            client: {
              select: {
                name: true,
              },
            },
          },
        },
        versions: {
          orderBy: {
            versionNumber: 'desc',
          },
          take: 1, // Solo la última versión
        },
        _count: {
          select: { versions: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        case: {
          include: {
            client: true,
          },
        },
        versions: {
          orderBy: {
            versionNumber: 'desc',
          },
          include: {
            generatedByUser: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundException(`Documento con ID ${id} no encontrado`);
    }

    return document;
  }

  async update(id: string, updateDocumentDto: UpdateDocumentDto) {
    await this.findOne(id);

    return this.prisma.document.update({
      where: { id },
      data: updateDocumentDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.document.delete({
      where: { id },
    });
  }

  /**
   * Obtiene el progreso detallado de un documento
   */
  async getDocumentProgress(id: string) {
    const document = await this.findOne(id);

    // Obtener la última versión para analizar su metadata
    const latestVersion = document.versions[0];

    if (!latestVersion) {
      return {
        documentId: document.id,
        documentType: document.documentType,
        currentStage: 'inicio',
        completedStages: [],
        pendingStages: DocumentsHelper.getStagesForDocumentType(
          document.documentType,
        ),
        progressPercentage: 0,
        totalVersions: 0,
        isComplete: false,
      };
    }

    const metadata = latestVersion.metadata as DocumentMetadata;
    const progress = DocumentsHelper.calculateProgress(
      document.documentType,
      metadata,
    );

    const nextStage = DocumentsHelper.getNextStage(
      document.documentType,
      progress.currentStage,
    );

    const isComplete = DocumentsHelper.isDocumentComplete(
      document.documentType,
      metadata,
    );

    return {
      documentId: document.id,
      documentType: document.documentType,
      documentTitle: document.title,
      documentStatus: document.status,
      ...progress,
      nextStage,
      totalVersions: document.versions.length,
      latestVersion: {
        id: latestVersion.id,
        versionNumber: latestVersion.versionNumber,
        generatedBy: latestVersion.generatedBy,
        stepName: latestVersion.stepName,
        createdAt: latestVersion.createdAt,
      },
      isComplete,
      allStages: DocumentsHelper.getStagesForDocumentType(document.documentType),
    };
  }
}
