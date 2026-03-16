import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { TimelineEventsService } from './timeline-events.service';
import { CreateTimelineEventDto } from './dto/create-timeline-event.dto';
import { UpdateTimelineEventDto } from './dto/update-timeline-event.dto';

@ApiTags('timeline-events')
@Controller('timeline-events')
export class TimelineEventsController {
  constructor(private readonly timelineEventsService: TimelineEventsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo evento de línea de tiempo' })
  @ApiBody({ type: CreateTimelineEventDto })
  @ApiResponse({ status: 201, description: 'Evento creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createTimelineEventDto: CreateTimelineEventDto) {
    return this.timelineEventsService.create(createTimelineEventDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los eventos, opcionalmente filtrados por caso o tipo' })
  @ApiQuery({
    name: 'caseId',
    required: false,
    description: 'ID del caso para filtrar eventos',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Tipo de evento para filtrar',
    example: 'audiencia',
  })
  @ApiResponse({ status: 200, description: 'Lista de eventos de línea de tiempo' })
  findAll(
    @Query('caseId') caseId?: string,
    @Query('type') type?: string,
  ) {
    return this.timelineEventsService.findAll(caseId, type);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un evento por ID' })
  @ApiParam({ name: 'id', description: 'ID del evento' })
  @ApiResponse({ status: 200, description: 'Evento encontrado' })
  @ApiResponse({ status: 404, description: 'Evento no encontrado' })
  findOne(@Param('id') id: string) {
    return this.timelineEventsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un evento' })
  @ApiParam({ name: 'id', description: 'ID del evento' })
  @ApiBody({ type: UpdateTimelineEventDto })
  @ApiResponse({ status: 200, description: 'Evento actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Evento no encontrado' })
  update(
    @Param('id') id: string,
    @Body() updateTimelineEventDto: UpdateTimelineEventDto,
  ) {
    return this.timelineEventsService.update(id, updateTimelineEventDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un evento' })
  @ApiParam({ name: 'id', description: 'ID del evento' })
  @ApiResponse({ status: 204, description: 'Evento eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Evento no encontrado' })
  remove(@Param('id') id: string) {
    return this.timelineEventsService.remove(id);
  }
}
