import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CaseType {
  TUTELA = 'tutela',
  DERECHO_PETICION = 'derecho_peticion',
  ACCION_POPULAR = 'accion_popular',
  OTROS = 'otros',
}

export enum CaseStatus {
  INTAKE = 'intake',
  EN_PROCESO = 'en_proceso',
  EN_REVISION = 'en_revision',
  CERRADO = 'cerrado',
}

export class CreateCaseDto {
  @ApiProperty({
    description: 'ID del cliente asociado al caso',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  clientId: string;

  @ApiProperty({
    description: 'ID del usuario que crea el caso',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsNotEmpty()
  @IsUUID()
  createdById: string;

  @ApiProperty({
    description: 'Tipo de caso',
    enum: CaseType,
    example: CaseType.TUTELA,
  })
  @IsNotEmpty()
  @IsEnum(CaseType)
  caseType: CaseType;

  @ApiProperty({
    description: 'Estado del caso',
    enum: CaseStatus,
    example: CaseStatus.INTAKE,
  })
  @IsNotEmpty()
  @IsEnum(CaseStatus)
  status: CaseStatus;

  @ApiProperty({
    description: 'Título del caso',
    example: 'Tutela por vulneración de derechos fundamentales',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Descripción detallada del caso',
    example: 'El cliente solicita protección de sus derechos fundamentales...',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Contexto adicional del caso en formato JSON',
    example: { hechos: 'Descripción de hechos', fechas: '2024-01-15' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  contextJson?: any;
}
