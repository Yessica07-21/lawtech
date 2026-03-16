import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum FileKind {
  INPUT = 'input',
  ARTIFACT = 'artifact',
}

export enum FileType {
  // Input types (materia prima)
  PDF = 'pdf',
  AUDIO = 'audio',
  AUDIO_LLAMADA = 'audio_llamada',
  IMAGEN = 'imagen',
  FOTOGRAFIA = 'fotografia',
  CARTA = 'carta',
  DOCUMENTO_SOPORTE = 'documento_soporte',
  ACTA = 'acta',
  CONTRATO = 'contrato',
  FACTURA = 'factura',
  HISTORIA_CLINICA = 'historia_clinica',
  // Artifact types (procesados por AI)
  TRANSCRIPTION = 'transcription',
  OCR = 'ocr',
  RESUMEN = 'resumen',
  ANALISIS = 'analisis',
}

export class CreateCaseFileDto {
  @ApiProperty({
    description: 'ID del caso asociado al archivo',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  caseId: string;

  @ApiProperty({
    description: 'Tipo de archivo (input o artifact)',
    enum: FileKind,
    example: FileKind.INPUT,
  })
  @IsNotEmpty()
  @IsEnum(FileKind)
  kind: FileKind;

  @ApiProperty({
    description: 'Formato del archivo',
    enum: FileType,
    example: FileType.PDF,
  })
  @IsNotEmpty()
  @IsEnum(FileType)
  fileType: FileType;

  @ApiProperty({
    description: 'URL del archivo en S3',
    example: 'https://s3.amazonaws.com/bucket/file.pdf',
  })
  @IsNotEmpty()
  @IsString()
  fileUrl: string;

  @ApiProperty({
    description: 'Nombre original del archivo',
    example: 'documento_cliente.pdf',
  })
  @IsNotEmpty()
  @IsString()
  originalName: string;

  @ApiProperty({
    description: 'Metadatos adicionales del archivo',
    example: { idioma: 'es', herramienta: 'whisper' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: any;
}
