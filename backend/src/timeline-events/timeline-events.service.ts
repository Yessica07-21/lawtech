import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTimelineEventDto } from './dto/create-timeline-event.dto';
import { UpdateTimelineEventDto } from './dto/update-timeline-event.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TimelineEventsService {
  constructor(private prisma: PrismaService) {}

  async create(createTimelineEventDto: CreateTimelineEventDto) {
    const { caseId, metadata, ...rest } = createTimelineEventDto;

    return this.prisma.timelineEvent.create({
      data: {
        ...rest,
        metadata: metadata as Prisma.InputJsonValue,
        case: {
          connect: { id: caseId },
        },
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

  async findAll(caseId?: string, type?: string) {
    const where: { caseId?: string; type?: string } = {};

    if (caseId) {
      where.caseId = caseId;
    }
    if (type) {
      where.type = type;
    }

    return this.prisma.timelineEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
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

  async findOne(id: string) {
    const timelineEvent = await this.prisma.timelineEvent.findUnique({
      where: { id },
      include: {
        case: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!timelineEvent) {
      throw new NotFoundException(`TimelineEvent with ID ${id} not found`);
    }

    return timelineEvent;
  }

  async update(id: string, updateTimelineEventDto: UpdateTimelineEventDto) {
    await this.findOne(id);

    const { caseId, metadata, ...rest } = updateTimelineEventDto;

    const data: Prisma.TimelineEventUpdateInput = { ...rest };

    if (metadata !== undefined) {
      data.metadata = metadata as Prisma.InputJsonValue;
    }

    if (caseId) {
      data.case = { connect: { id: caseId } };
    }

    return this.prisma.timelineEvent.update({
      where: { id },
      data,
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

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.timelineEvent.delete({
      where: { id },
    });

    return { message: 'TimelineEvent deleted successfully' };
  }
}
