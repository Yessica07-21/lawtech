import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export enum CaseStatus {
  INTAKE = 'intake',
  EN_PROCESO = 'en_proceso',
  EN_REVISION = 'en_revision',
  CERRADO = 'cerrado',
}

export enum CaseType {
  TUTELA = 'tutela',
  DERECHO_PETICION = 'derecho_peticion',
  ACCION_CUMPLIMIENTO = 'accion_cumplimiento',
  HABEAS_CORPUS = 'habeas_corpus',
  ACCION_POPULAR = 'accion_popular',
}

export class FilterCaseDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filtrar por estado del caso',
    enum: CaseStatus,
    example: CaseStatus.EN_PROCESO,
  })
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @ApiPropertyOptional({
    description: 'Filtrar por tipo de caso',
    enum: CaseType,
    example: CaseType.TUTELA,
  })
  @IsOptional()
  @IsEnum(CaseType)
  caseType?: CaseType;

  @ApiPropertyOptional({
    description: 'Filtrar por ID de cliente',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Búsqueda por texto en título y descripción',
    example: 'tutela salud',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
