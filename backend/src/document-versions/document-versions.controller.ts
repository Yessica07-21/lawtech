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
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiQuery } from '@nestjs/swagger';
import { DocumentVersionsService } from './document-versions.service';
import { CreateDocumentVersionDto } from './dto/create-document-version.dto';
import { UpdateDocumentVersionDto } from './dto/update-document-version.dto';

@ApiTags('document-versions')
@Controller('document-versions')
export class DocumentVersionsController {
  constructor(private readonly documentVersionsService: DocumentVersionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear una nueva versión de documento' })
  @ApiBody({ type: CreateDocumentVersionDto })
  @ApiResponse({ status: 201, description: 'Versión de documento creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createDocumentVersionDto: CreateDocumentVersionDto) {
    return this.documentVersionsService.create(createDocumentVersionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las versiones de documento' })
  @ApiQuery({ name: 'documentId', required: false, description: 'Filtrar por ID de documento' })
  @ApiResponse({ status: 200, description: 'Lista de versiones de documento' })
  findAll(@Query('documentId') documentId?: string) {
    if (documentId) {
      return this.documentVersionsService.findByDocumentId(documentId);
    }
    return this.documentVersionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una versión de documento por ID' })
  @ApiParam({ name: 'id', description: 'ID de la versión de documento' })
  @ApiResponse({ status: 200, description: 'Versión de documento encontrada' })
  @ApiResponse({ status: 404, description: 'Versión de documento no encontrada' })
  findOne(@Param('id') id: string) {
    return this.documentVersionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una versión de documento' })
  @ApiParam({ name: 'id', description: 'ID de la versión de documento' })
  @ApiBody({ type: UpdateDocumentVersionDto })
  @ApiResponse({ status: 200, description: 'Versión de documento actualizada exitosamente' })
  @ApiResponse({ status: 404, description: 'Versión de documento no encontrada' })
  update(@Param('id') id: string, @Body() updateDocumentVersionDto: UpdateDocumentVersionDto) {
    return this.documentVersionsService.update(id, updateDocumentVersionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una versión de documento' })
  @ApiParam({ name: 'id', description: 'ID de la versión de documento' })
  @ApiResponse({ status: 204, description: 'Versión de documento eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Versión de documento no encontrada' })
  remove(@Param('id') id: string) {
    return this.documentVersionsService.remove(id);
  }
}
