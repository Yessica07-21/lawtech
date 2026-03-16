import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum GeneratedBy {
  AI = 'ai',
  HUMAN = 'human',
  SYSTEM = 'system',
}

export class CreateDocumentVersionDto {
  @ApiProperty({
    description: 'ID del documento al que pertenece esta versión',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  documentId: string;

  @ApiProperty({
    description: 'Número de versión del documento',
    example: 1,
    minimum: 1,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  versionNumber: number;

  @ApiProperty({
    description: 'URL del archivo de esta versión en S3',
    example: 'https://s3.amazonaws.com/bucket/document_v1.docx',
  })
  @IsNotEmpty()
  @IsString()
  fileUrl: string;

  @ApiProperty({
    description: 'Quién generó esta versión',
    enum: GeneratedBy,
    example: GeneratedBy.AI,
  })
  @IsNotEmpty()
  @IsEnum(GeneratedBy)
  generatedBy: GeneratedBy;

  @ApiProperty({
    description: 'ID del usuario que generó esta versión (opcional)',
    example: '123e4567-e89b-12d3-a456-426614174001',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  generatedByUserId?: string;

  @ApiProperty({
    description: 'Nombre del paso o acción que generó esta versión',
    example: 'generar_v1',
  })
  @IsNotEmpty()
  @IsString()
  stepName: string;

  @ApiProperty({
    description: 'Metadatos adicionales de la versión',
    example: { modelo: 'gpt-4', parametros: { temperature: 0.7 } },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: any;
}
