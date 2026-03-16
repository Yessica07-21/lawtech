import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFactDto } from './dto/create-fact.dto';
import { UpdateFactDto } from './dto/update-fact.dto';

@Injectable()
export class FactsService {
  constructor(private prisma: PrismaService) {}

  async create(createFactDto: CreateFactDto) {
    return this.prisma.fact.create({
      data: createFactDto,
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
        caseFile: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    });
  }

  async findAll(caseId?: string) {
    const where = caseId ? { caseId } : {};

    return this.prisma.fact.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
        caseFile: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const fact = await this.prisma.fact.findUnique({
      where: { id },
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
        caseFile: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    });

    if (!fact) {
      throw new NotFoundException(`Fact with ID ${id} not found`);
    }

    return fact;
  }

  async update(id: string, updateFactDto: UpdateFactDto) {
    // Verificar que el fact existe
    await this.findOne(id);

    return this.prisma.fact.update({
      where: { id },
      data: updateFactDto,
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
        caseFile: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    // Verificar que el fact existe
    await this.findOne(id);

    await this.prisma.fact.delete({
      where: { id },
    });

    return { message: 'Fact deleted successfully' };
  }
}
