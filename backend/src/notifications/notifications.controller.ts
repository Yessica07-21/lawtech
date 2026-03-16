import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Patch,
  Sse,
  MessageEvent,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { N8nWebhookDto } from './dto/n8n-webhook.dto';
import { Observable, map, filter } from 'rxjs';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly jwtService: JwtService,
  ) {}

  @Public()
  @Post('webhook/n8n/test')
  @ApiOperation({ summary: 'Test n8n webhook', description: 'Endpoint de prueba para verificar la conexion con n8n. No requiere autenticacion.' })
  @ApiResponse({ status: 201, description: 'Webhook de prueba recibido correctamente' })
  async handleN8nWebhookTest(@Body() webhookDto: N8nWebhookDto) {
    console.log('🔔 TEST Webhook received:', JSON.stringify(webhookDto, null, 2));
    console.log('📊 Hallazgos recibidos:', JSON.stringify(webhookDto.hallazgos, null, 2));
    console.log('📝 Cantidad de hallazgos:', webhookDto.hallazgos?.length || 0);

    return {
      success: true,
      message: 'Test webhook recibido correctamente',
      data: {
        hallazgosRecibidos: webhookDto.hallazgos?.length || 0,
        hallazgos: webhookDto.hallazgos,
        recomendacionFinal: webhookDto.recomendacionFinal,
      },
    };
  }

  @Public()
  @Post('webhook/n8n')
  @ApiOperation({ summary: 'Recibir webhook de n8n', description: 'Callback de n8n para notificar el resultado de la generacion de documentos. Procesa estados completed y failed.' })
  @ApiResponse({ status: 201, description: 'Notificacion creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Estado desconocido o campos requeridos faltantes' })
  async handleN8nWebhook(@Body() webhookDto: N8nWebhookDto) {
    console.log('🔔 Webhook received from n8n:', JSON.stringify(webhookDto, null, 2));
    const {
      caseId,
      documentId,
      status,
      message,
      documentUrl,
      metadata,
      documentType,
      estado,
      riesgo,
      observacionesGenerales,
      hallazgos,
      camposFaltantes,
      variablesNoReemplazadas,
      accionesDisponibles,
      recomendacionFinal,
    } = webhookDto;

    if (status === 'completed' && documentUrl) {
      // If caseId is not provided, try to get it from documentId
      let finalCaseId = caseId;

      if (!finalCaseId && documentId) {
        const document = await this.notificationsService['prisma'].document.findUnique({
          where: { id: documentId },
          select: { caseId: true },
        });

        if (document) {
          finalCaseId = document.caseId;
        }
      }

      if (!finalCaseId) {
        return {
          success: false,
          message: 'caseId is required when documentId is not provided or invalid',
        };
      }

      // Combine all analysis data into enriched metadata
      const enrichedMetadata = {
        ...metadata,
        documentType,
        estado,
        riesgo,
        observacionesGenerales,
        hallazgos: hallazgos || [],
        camposFaltantes: camposFaltantes || [],
        variablesNoReemplazadas: variablesNoReemplazadas || [],
        accionesDisponibles: accionesDisponibles || [],
        recomendacionFinal: recomendacionFinal || '',
      };

      await this.notificationsService.createDocumentCompletedNotification(
        finalCaseId,
        documentId || null,
        documentUrl,
        enrichedMetadata,
      );

      return {
        success: true,
        message: 'Notification created successfully',
      };
    }

    if (status === 'failed') {
      // Handle failure case
      let finalCaseId = caseId;

      // If caseId is not provided, try to get it from documentId
      if (!finalCaseId && documentId) {
        const document = await this.notificationsService['prisma'].document.findUnique({
          where: { id: documentId },
          select: { caseId: true },
        });

        if (document) {
          finalCaseId = document.caseId;
        }
      }

      if (!finalCaseId) {
        return {
          success: false,
          message: 'caseId or documentId is required for failed status',
        };
      }

      const caseRecord = await this.notificationsService['prisma'].case.findUnique({
        where: { id: finalCaseId },
      });

      if (caseRecord) {
        await this.notificationsService.create({
          userId: caseRecord.createdById,
          type: 'document_failed',
          title: 'Error al generar documento',
          message: message || 'Ocurrió un error al generar el documento',
          relatedId: finalCaseId,
          relatedType: 'case',
          metadata,
        });
      }

      return {
        success: true,
        message: 'Error notification created',
      };
    }

    return {
      success: false,
      message: 'Unknown status or missing required fields',
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Crear notificacion', description: 'Crea una nueva notificacion para un usuario' })
  @ApiResponse({ status: 201, description: 'Notificacion creada exitosamente' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationsService.create(createNotificationDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Listar notificaciones', description: 'Obtiene todas las notificaciones del usuario autenticado' })
  @ApiQuery({ name: 'unreadOnly', required: false, type: String, description: 'Filtrar solo no leidas (true/false)' })
  @ApiResponse({ status: 200, description: 'Lista de notificaciones del usuario' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  findAll(
    @CurrentUser() user: any,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    return this.notificationsService.findAll(
      user.id,
      unreadOnly === 'true',
    );
  }

  @Get('unread-count')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obtener contador de no leidas', description: 'Retorna la cantidad de notificaciones no leidas del usuario' })
  @ApiResponse({ status: 200, description: 'Contador de notificaciones no leidas' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  getUnreadCount(@CurrentUser() user: any) {
    return this.notificationsService.getUnreadCount(user.id);
  }

  @Patch(':id/read')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Marcar como leida', description: 'Marca una notificacion especifica como leida' })
  @ApiResponse({ status: 200, description: 'Notificacion marcada como leida' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Notificacion no encontrada' })
  markAsRead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.notificationsService.markAsRead(id, user.id);
  }

  @Post('mark-all-read')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Marcar todas como leidas', description: 'Marca todas las notificaciones del usuario como leidas' })
  @ApiResponse({ status: 201, description: 'Todas las notificaciones marcadas como leidas' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  markAllAsRead(@CurrentUser() user: any) {
    return this.notificationsService.markAllAsRead(user.id);
  }

  @Public()
  @Sse('stream')
  @ApiOperation({ summary: 'Stream de notificaciones (SSE)', description: 'Conexion Server-Sent Events para recibir notificaciones en tiempo real. Requiere token JWT como query parameter.' })
  @ApiQuery({ name: 'token', required: true, type: String, description: 'JWT token para autenticacion' })
  @ApiResponse({ status: 200, description: 'Stream SSE de notificaciones' })
  @ApiResponse({ status: 401, description: 'Token invalido o no proporcionado' })
  async streamNotifications(
    @Query('token') token: string,
  ): Promise<Observable<MessageEvent>> {
    console.log('🔌 SSE connection attempt');
    console.log('Token received:', token ? 'YES (length: ' + token.length + ')' : 'NO');

    // Validate token manually since SSE doesn't support headers
    if (!token) {
      console.log('❌ No token provided');
      throw new UnauthorizedException('Token is required');
    }

    // Get user from token
    let userId: string;

    try {
      console.log('🔐 Verifying token...');
      const decoded = this.jwtService.verify(token);
      userId = decoded.sub;
      console.log('✅ Token valid for user:', userId);
    } catch (error) {
      console.log('❌ Token verification failed:', error.message);
      throw new UnauthorizedException('Invalid token');
    }

    return this.notificationsService.getNotificationStream().pipe(
      filter((event) => event.userId === userId),
      map((event) => ({
        data: event.notification,
      } as MessageEvent)),
    );
  }
}
