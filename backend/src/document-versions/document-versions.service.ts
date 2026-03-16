import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentVersionDto } from './dto/create-document-version.dto';
import { UpdateDocumentVersionDto } from './dto/update-document-version.dto';

@Injectable()
export class DocumentVersionsService {
  constructor(private prisma: PrismaService) {}

  async create(createDocumentVersionDto: CreateDocumentVersionDto) {
    return this.prisma.documentVersion.create({
      data: createDocumentVersionDto,
      include: {
        document: {
          select: {
            id: true,
            title: true,
            documentType: true,
          },
        },
        generatedByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.documentVersion.findMany({
      orderBy: [{ documentId: 'desc' }, { versionNumber: 'desc' }],
      include: {
        document: {
          select: {
            id: true,
            title: true,
            documentType: true,
          },
        },
        generatedByUser: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findByDocumentId(documentId: string) {
    return this.prisma.documentVersion.findMany({
      where: { documentId },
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
    });
  }

  async findOne(id: string) {
    const version = await this.prisma.documentVersion.findUnique({
      where: { id },
      include: {
        document: true,
        generatedByUser: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!version) {
      throw new NotFoundException(`Versión con ID ${id} no encontrada`);
    }

    return version;
  }

  async update(id: string, updateDocumentVersionDto: UpdateDocumentVersionDto) {
    await this.findOne(id);

    return this.prisma.documentVersion.update({
      where: { id },
      data: updateDocumentVersionDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.documentVersion.delete({
      where: { id },
    });
  }
}
