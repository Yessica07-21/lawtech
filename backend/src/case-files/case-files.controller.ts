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
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CaseFilesService } from './case-files.service';
import { CreateCaseFileDto } from './dto/create-case-file.dto';
import { UpdateCaseFileDto } from './dto/update-case-file.dto';
import { UploadFileDto } from './dto/upload-file.dto';

@ApiTags('case-files')
@Controller('case-files')
export class CaseFilesController {
  constructor(private readonly caseFilesService: CaseFilesService) {}

  /**
   * Upload single file to S3
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Subir un archivo a S3 y asociarlo a un caso' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        caseId: { type: 'string', format: 'uuid' },
        kind: { type: 'string', enum: ['input', 'artifact'] },
        fileType: {
          type: 'string',
          enum: [
            'pdf',
            'audio',
            'imagen',
            'video',
            'transcription',
            'ocr',
            'resumen',
            'document',
            'other',
          ],
        },
        description: { type: 'string' },
        metadata: { type: 'object' },
        version: { type: 'string' },
        relatedFileId: { type: 'string', format: 'uuid' },
      },
      required: ['file', 'caseId', 'kind', 'fileType'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Archivo subido exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos o archivo no proporcionado',
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return this.caseFilesService.uploadFile(file, uploadFileDto);
  }

  /**
   * Upload multiple files to S3
   */
  @Post('upload/multiple')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Subir múltiples archivos a S3' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        caseId: { type: 'string', format: 'uuid' },
        kind: { type: 'string', enum: ['input', 'artifact'] },
        fileType: {
          type: 'string',
          enum: [
            'pdf',
            'audio',
            'imagen',
            'video',
            'transcription',
            'ocr',
            'resumen',
            'document',
            'other',
          ],
        },
        description: { type: 'string' },
        metadata: { type: 'object' },
      },
      required: ['files', 'caseId', 'kind', 'fileType'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Archivos subidos (puede incluir errores parciales)',
  })
  @UseInterceptors(FilesInterceptor('files', 10)) // Máximo 10 archivos
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadFileDto: UploadFileDto,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return this.caseFilesService.uploadMultipleFiles(files, uploadFileDto);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo archivo de caso manualmente' })
  @ApiBody({ type: CreateCaseFileDto })
  @ApiResponse({
    status: 201,
    description: 'Archivo de caso creado exitosamente',
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() createCaseFileDto: CreateCaseFileDto) {
    return this.caseFilesService.create(createCaseFileDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los archivos de caso' })
  @ApiQuery({ name: 'caseId', required: false, description: 'Filtrar por ID de caso' })
  @ApiResponse({ status: 200, description: 'Lista de archivos de caso' })
  findAll(@Query('caseId') caseId?: string) {
    if (caseId) {
      return this.caseFilesService.findByCaseId(caseId);
    }
    return this.caseFilesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un archivo de caso por ID' })
  @ApiParam({ name: 'id', description: 'ID del archivo de caso' })
  @ApiResponse({ status: 200, description: 'Archivo de caso encontrado' })
  @ApiResponse({ status: 404, description: 'Archivo de caso no encontrado' })
  findOne(@Param('id') id: string) {
    return this.caseFilesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un archivo de caso' })
  @ApiParam({ name: 'id', description: 'ID del archivo de caso' })
  @ApiBody({ type: UpdateCaseFileDto })
  @ApiResponse({ status: 200, description: 'Archivo de caso actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Archivo de caso no encontrado' })
  update(@Param('id') id: string, @Body() updateCaseFileDto: UpdateCaseFileDto) {
    return this.caseFilesService.update(id, updateCaseFileDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un archivo de caso' })
  @ApiParam({ name: 'id', description: 'ID del archivo de caso' })
  @ApiResponse({ status: 204, description: 'Archivo de caso eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Archivo de caso no encontrado' })
  remove(@Param('id') id: string) {
    return this.caseFilesService.remove(id);
  }
}
