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
import { FactsService } from './facts.service';
import { CreateFactDto } from './dto/create-fact.dto';
import { UpdateFactDto } from './dto/update-fact.dto';

@ApiTags('facts')
@Controller('facts')
export class FactsController {
  constructor(private readonly factsService: FactsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo hecho' })
  @ApiBody({ type: CreateFactDto })
  @ApiResponse({ status: 201, description: 'Hecho creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createFactDto: CreateFactDto) {
    return this.factsService.create(createFactDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los hechos, opcionalmente filtrados por caso' })
  @ApiQuery({
    name: 'caseId',
    required: false,
    description: 'ID del caso para filtrar hechos',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Lista de hechos' })
  findAll(@Query('caseId') caseId?: string) {
    return this.factsService.findAll(caseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un hecho por ID' })
  @ApiParam({ name: 'id', description: 'ID del hecho' })
  @ApiResponse({ status: 200, description: 'Hecho encontrado' })
  @ApiResponse({ status: 404, description: 'Hecho no encontrado' })
  findOne(@Param('id') id: string) {
    return this.factsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un hecho' })
  @ApiParam({ name: 'id', description: 'ID del hecho' })
  @ApiBody({ type: UpdateFactDto })
  @ApiResponse({ status: 200, description: 'Hecho actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Hecho no encontrado' })
  update(@Param('id') id: string, @Body() updateFactDto: UpdateFactDto) {
    return this.factsService.update(id, updateFactDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un hecho' })
  @ApiParam({ name: 'id', description: 'ID del hecho' })
  @ApiResponse({ status: 204, description: 'Hecho eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Hecho no encontrado' })
  remove(@Param('id') id: string) {
    return this.factsService.remove(id);
  }
}
