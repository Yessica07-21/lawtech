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
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@ApiTags('notes')
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear una nueva nota' })
  @ApiBody({ type: CreateNoteDto })
  @ApiResponse({ status: 201, description: 'Nota creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createNoteDto: CreateNoteDto) {
    return this.notesService.create(createNoteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las notas, opcionalmente filtradas por caso o usuario' })
  @ApiQuery({
    name: 'caseId',
    required: false,
    description: 'ID del caso para filtrar notas',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiQuery({
    name: 'userId',
    required: false,
    description: 'ID del usuario para filtrar notas',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @ApiResponse({ status: 200, description: 'Lista de notas' })
  findAll(
    @Query('caseId') caseId?: string,
    @Query('userId') userId?: string,
  ) {
    return this.notesService.findAll(caseId, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una nota por ID' })
  @ApiParam({ name: 'id', description: 'ID de la nota' })
  @ApiResponse({ status: 200, description: 'Nota encontrada' })
  @ApiResponse({ status: 404, description: 'Nota no encontrada' })
  findOne(@Param('id') id: string) {
    return this.notesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una nota' })
  @ApiParam({ name: 'id', description: 'ID de la nota' })
  @ApiBody({ type: UpdateNoteDto })
  @ApiResponse({ status: 200, description: 'Nota actualizada exitosamente' })
  @ApiResponse({ status: 404, description: 'Nota no encontrada' })
  update(@Param('id') id: string, @Body() updateNoteDto: UpdateNoteDto) {
    return this.notesService.update(id, updateNoteDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una nota' })
  @ApiParam({ name: 'id', description: 'ID de la nota' })
  @ApiResponse({ status: 204, description: 'Nota eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Nota no encontrada' })
  remove(@Param('id') id: string) {
    return this.notesService.remove(id);
  }
}
