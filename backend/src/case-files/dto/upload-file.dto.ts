import { IsString, IsUUID, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum FileKind {
  INPUT = 'input',
  ARTIFACT = 'artifact',
}

export enum FileType {
  PDF = 'pdf',
  AUDIO = 'audio',
  IMAGE = 'imagen',
  VIDEO = 'video',
  TRANSCRIPTION = 'transcription',
  OCR = 'ocr',
  RESUMEN = 'resumen',
  DOCUMENT = 'document',
  OTHER = 'other',
}

export class UploadFileDto {
  @ApiProperty({ description: 'ID del caso al que pertenece el archivo' })
  @IsUUID()
  caseId: string;

  @ApiProperty({
    description: 'Tipo de archivo (input o artifact)',
    enum: FileKind,
  })
  @IsEnum(FileKind)
  kind: FileKind;

  @ApiProperty({
    description: 'Tipo específico del archivo',
    enum: FileType,
  })
  @IsEnum(FileType)
  fileType: FileType;

  @ApiProperty({
    description: 'Metadata adicional del archivo',
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty({
    description: 'Descripción opcional del archivo',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Versión del archivo (para control de versiones)',
    required: false,
  })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiProperty({
    description: 'ID del archivo relacionado (para versionado)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  relatedFileId?: string;
}
