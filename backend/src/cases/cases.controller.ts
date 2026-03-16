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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CasesService } from './cases.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { FilterCaseDto } from './dto/filter-case.dto';
import { RequestDraftDto } from './dto/request-draft.dto';

@ApiTags('cases')
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo caso' })
  @ApiBody({ type: CreateCaseDto })
  @ApiResponse({ status: 201, description: 'Caso creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createCaseDto: CreateCaseDto) {
    return this.casesService.create(createCaseDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los casos con paginación, filtros y búsqueda' })
  @ApiResponse({ status: 200, description: 'Lista paginada de casos con filtros aplicados' })
  findAll(@Query() filterDto: FilterCaseDto) {
    return this.casesService.findAll(filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un caso por ID' })
  @ApiParam({ name: 'id', description: 'ID del caso' })
  @ApiResponse({ status: 200, description: 'Caso encontrado' })
  @ApiResponse({ status: 404, description: 'Caso no encontrado' })
  findOne(@Param('id') id: string) {
    return this.casesService.findOne(id);
  }

  @Get(':id/context')
  @ApiOperation({
    summary: 'Obtener contexto del caso para sistema multiagente',
    description: 'Retorna toda la información del caso organizada para procesamiento por agentes AI, incluyendo archivos de entrada (inputs) y hechos relevantes.'
  })
  @ApiParam({ name: 'id', description: 'ID del caso' })
  @ApiResponse({
    status: 200,
    description: 'Contexto del caso con archivos organizados por tipo',
    schema: {
      example: {
        caseId: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Tutela por vulneración de derechos',
        caseType: 'tutela',
        client: { name: 'Juan Pérez', documentId: '123456789' },
        files: {
          total: 5,
          byType: {
            audio_llamada: [{ url: 's3://...', originalName: 'llamada1.mp3' }],
            carta: [{ url: 's3://...', originalName: 'carta_eps.pdf' }]
          }
        },
        relevantFacts: [{ content: 'El cliente fue atendido...', type: 'hecho' }]
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Caso no encontrado' })
  getCaseContext(@Param('id') id: string) {
    return this.casesService.getCaseContext(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un caso' })
  @ApiParam({ name: 'id', description: 'ID del caso' })
  @ApiBody({ type: UpdateCaseDto })
  @ApiResponse({ status: 200, description: 'Caso actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Caso no encontrado' })
  update(@Param('id') id: string, @Body() updateCaseDto: UpdateCaseDto) {
    return this.casesService.update(id, updateCaseDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un caso' })
  @ApiParam({ name: 'id', description: 'ID del caso' })
  @ApiResponse({ status: 204, description: 'Caso eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Caso no encontrado' })
  remove(@Param('id') id: string) {
    return this.casesService.remove(id);
  }

  @Post(':id/request-draft')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Solicitar redacción de documento',
    description: 'Envía una solicitud a n8n para generar un documento legal basado en los datos del caso'
  })
  @ApiParam({ name: 'id', description: 'ID del caso' })
  @ApiBody({ type: RequestDraftDto })
  @ApiResponse({ status: 200, description: 'Solicitud enviada exitosamente' })
  @ApiResponse({ status: 404, description: 'Caso no encontrado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 502, description: 'Error al comunicarse con n8n' })
  requestDocumentDraft(@Param('id') id: string, @Body() requestDraftDto: RequestDraftDto) {
    return this.casesService.requestDocumentDraft(id, requestDraftDto.documentType);
  }
}
