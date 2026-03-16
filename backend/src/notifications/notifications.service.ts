import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Subject } from 'rxjs';

export interface NotificationEvent {
  userId: string;
  notification: any;
}

@Injectable()
export class NotificationsService {
  private notificationSubject = new Subject<NotificationEvent>();

  constructor(private prisma: PrismaService) {}

  async create(createNotificationDto: CreateNotificationDto) {
    console.log('📝 Creating notification:', JSON.stringify(createNotificationDto, null, 2));
    const notification = await this.prisma.notification.create({
      data: createNotificationDto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    console.log('✅ Notification created:', notification.id);

    // Emit event for SSE
    console.log('📡 Emitting SSE event for user:', notification.userId);
    this.notificationSubject.next({
      userId: notification.userId,
      notification,
    });

    return notification;
  }

  async findAll(userId: string, unreadOnly = false) {
    const where: any = { userId };

    if (unreadOnly) {
      where.isRead = false;
    }

    return this.prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!notification) {
      return null;
    }

    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return { count };
  }

  getNotificationStream() {
    return this.notificationSubject.asObservable();
  }

  async createDocumentCompletedNotification(
    caseId: string,
    documentId: string | null,
    documentUrl: string,
    metadata?: any,
  ) {
    // Get the case to find the creator
    const caseRecord = await this.prisma.case.findUnique({
      where: { id: caseId },
      include: {
        createdBy: true,
      },
    });

    if (!caseRecord) {
      throw new Error('Case not found');
    }

    return this.create({
      userId: caseRecord.createdById,
      type: 'document_completed',
      title: 'Documento completado',
      message: `El documento para el caso "${caseRecord.title}" ha sido generado exitosamente`,
      relatedId: caseId, // Always use caseId (UUID) as relatedId
      relatedType: 'case',
      metadata: {
        caseId,
        documentId, // Google Docs ID stored in metadata
        documentUrl,
        ...metadata,
      },
    });
  }
}
