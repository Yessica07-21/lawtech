import { Injectable, NotFoundException, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { PaginatedResult } from '../common/dto/pagination.dto';
import { FilterCaseDto } from './dto/filter-case.dto';

@Injectable()
export class CasesService {
  constructor(private prisma: PrismaService) {}

  async create(createCaseDto: CreateCaseDto) {
    return this.prisma.case.create({
      data: createCaseDto,
      include: {
        client: true,
        createdBy: true,
      },
    });
  }

  async findAll(filterDto: FilterCaseDto): Promise<PaginatedResult<any>> {
    const { page = 1, limit = 10, status, caseType, clientId, search } = filterDto;
    const skip = (page - 1) * limit;

    // Construir filtros dinámicos
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (caseType) {
      where.caseType = caseType;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          client: {
            select: {
              id: true,
              name: true,
              documentId: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          _count: {
            select: {
              documents: true,
              caseFiles: true,
            },
          },
        },
      }),
      this.prisma.case.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string) {
    const caseRecord = await this.prisma.case.findUnique({
      where: { id },
      include: {
        client: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        documents: {
          include: {
            _count: {
              select: { versions: true },
            },
          },
        },
        caseFiles: true,
      },
    });

    if (!caseRecord) {
      throw new NotFoundException(`Caso con ID ${id} no encontrado`);
    }

    return caseRecord;
  }

  async update(id: string, updateCaseDto: UpdateCaseDto) {
    await this.findOne(id);

    return this.prisma.case.update({
      where: { id },
      data: updateCaseDto,
      include: {
        client: true,
        createdBy: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.case.delete({
      where: { id },
    });
  }

  /**
   * Get case context for multiagent system
   * Returns all input files (CaseFiles) organized for AI processing
   */
  async getCaseContext(id: string) {
    const caseRecord = await this.prisma.case.findUnique({
      where: { id },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            documentId: true,
            email: true,
            phone: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        caseFiles: {
          where: {
            kind: 'input', // Solo archivos de entrada (materia prima)
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
        facts: {
          where: {
            isRelevant: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!caseRecord) {
      throw new NotFoundException(`Caso con ID ${id} no encontrado`);
    }

    // Organizar archivos por tipo
    const filesByType = caseRecord.caseFiles.reduce((acc, file) => {
      const type = file.fileType;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push({
        id: file.id,
        url: file.fileUrl,
        originalName: file.originalName,
        metadata: file.metadata,
        createdAt: file.createdAt,
      });
      return acc;
    }, {} as Record<string, any[]>);

    return {
      caseId: caseRecord.id,
      title: caseRecord.title,
      description: caseRecord.description,
      caseType: caseRecord.caseType,
      status: caseRecord.status,
      contextJson: caseRecord.contextJson,
      client: caseRecord.client,
      createdBy: caseRecord.createdBy,
      createdAt: caseRecord.createdAt,
      updatedAt: caseRecord.updatedAt,
      // Archivos organizados por tipo para facilitar procesamiento
      files: {
        total: caseRecord.caseFiles.length,
        byType: filesByType,
        all: caseRecord.caseFiles.map(file => ({
          id: file.id,
          type: file.fileType,
          url: file.fileUrl,
          originalName: file.originalName,
          metadata: file.metadata,
          createdAt: file.createdAt,
        })),
      },
      // Hechos relevantes del caso
      relevantFacts: caseRecord.facts.map(fact => ({
        id: fact.id,
        content: fact.content,
        type: fact.type,
        order: fact.order,
      })),
    };
  }

  /**
   * Request document draft via n8n webhook
   */
  async requestDocumentDraft(caseId: string, documentType: string) {
    // Get case with files
    const caseRecord = await this.prisma.case.findUnique({
      where: { id: caseId },
      include: {
        caseFiles: {
          where: {
            kind: 'input', // Solo archivos de entrada
          },
          select: {
            id: true,
            fileUrl: true,
            originalName: true,
            fileType: true,
            metadata: true,
          },
        },
      },
    });

    if (!caseRecord) {
      throw new NotFoundException(`Caso con ID ${caseId} no encontrado`);
    }

    const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'https://n8n.insightyai.com/webhook/e8bdfefc-98ba-4dc1-a99d-4f6a8f6f1b81';

    const payload = {
      caseId,
      documentType: documentType,
      files: caseRecord.caseFiles,
    };

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new HttpException(
          'Error al enviar solicitud a n8n',
          HttpStatus.BAD_GATEWAY,
        );
      }

      return { success: true, message: 'Solicitud de redacción enviada exitosamente' };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error al comunicarse con el servicio de redacción',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
