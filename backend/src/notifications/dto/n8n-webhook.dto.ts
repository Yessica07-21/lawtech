import { IsString, IsUUID, IsOptional, IsObject, IsUrl, ValidateIf, IsArray, IsEnum, ValidateNested, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum EstadoDocumento {
  APTO = 'APTO',
  APTO_CON_OBSERVACIONES = 'APTO_CON_OBSERVACIONES',
  NO_APTO = 'NO_APTO',
}

export class Hallazgo {
  // Campos en minúsculas (formato original)
  @ApiPropertyOptional({ description: 'Seccion del documento donde se encontro el hallazgo', example: 'Hechos' })
  @IsString()
  @IsOptional()
  seccion?: string;

  @ApiPropertyOptional({ description: 'Descripcion del hallazgo', example: 'Falta fecha de los hechos' })
  @IsString()
  @IsOptional()
  descripcion?: string;

  @ApiPropertyOptional({ description: 'Severidad del hallazgo', enum: ['alta', 'media', 'baja'], example: 'media' })
  @IsString()
  @IsOptional()
  severidad?: 'alta' | 'media' | 'baja';

  @ApiPropertyOptional({ description: 'Recomendacion para corregir el hallazgo', example: 'Agregar fecha especifica de los hechos' })
  @IsString()
  @IsOptional()
  recomendacion?: string;

  // Campos en MAYÚSCULAS (formato n8n)
  @ApiPropertyOptional({ description: 'Seccion (formato n8n)', example: 'PRETENSIONES' })
  @IsString()
  @IsOptional()
  SECCION?: string;

  @ApiPropertyOptional({ description: 'Tipo de hallazgo (formato n8n)', example: 'ERROR' })
  @IsString()
  @IsOptional()
  TIPO?: string;

  @ApiPropertyOptional({ description: 'Descripcion (formato n8n)', example: 'Campo sin completar' })
  @IsString()
  @IsOptional()
  DESCRIPCION?: string;

  @ApiPropertyOptional({ description: 'Gravedad (formato n8n)', enum: ['ALTA', 'MEDIA', 'BAJA'], example: 'MEDIA' })
  @IsString()
  @IsOptional()
  GRAVEDAD?: 'ALTA' | 'MEDIA' | 'BAJA';

  @ApiPropertyOptional({ description: 'Indica si requiere correccion (formato n8n)', example: true })
  @IsBoolean()
  @IsOptional()
  REQUIERE_CORRECCION?: boolean;
}

export class N8nWebhookDto {
  @ApiPropertyOptional({ description: 'ID del caso asociado', example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsOptional()
  caseId?: string;

  @ApiPropertyOptional({ description: 'ID del documento generado', example: 'doc-123' })
  @IsString()
  @IsOptional()
  documentId?: string;

  @ApiProperty({ description: 'Estado del procesamiento', example: 'completed', enum: ['completed', 'failed'] })
  @IsString()
  status: string;

  @ApiPropertyOptional({ description: 'Mensaje descriptivo del resultado', example: 'Documento generado exitosamente' })
  @IsString()
  @IsOptional()
  message?: string;

  @ApiPropertyOptional({ description: 'URL del documento generado en S3', example: 'https://bucket.s3.amazonaws.com/documents/tutela.pdf' })
  @IsUrl()
  @IsOptional()
  documentUrl?: string;

  @ApiPropertyOptional({ description: 'Metadata adicional del procesamiento' })
  @IsObject()
  @IsOptional()
  metadata?: any;

  // Campos para análisis de documento
  @ApiPropertyOptional({ description: 'Tipo de documento analizado', example: 'tutela' })
  @IsString()
  @IsOptional()
  documentType?: string;

  @ApiPropertyOptional({ description: 'Estado del analisis del documento', enum: EstadoDocumento, example: EstadoDocumento.APTO_CON_OBSERVACIONES })
  @IsEnum(EstadoDocumento)
  @IsOptional()
  estado?: EstadoDocumento;

  @ApiPropertyOptional({ description: 'Nivel de riesgo identificado', example: 'medio' })
  @IsString()
  @IsOptional()
  riesgo?: string;

  @ApiPropertyOptional({ description: 'Observaciones generales del analisis', example: 'El documento cumple con los requisitos basicos pero tiene observaciones menores' })
  @IsString()
  @IsOptional()
  observacionesGenerales?: string;

  @ApiPropertyOptional({ description: 'Lista de hallazgos del analisis', type: [Hallazgo] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Hallazgo)
  @IsOptional()
  hallazgos?: Hallazgo[];

  @ApiPropertyOptional({ description: 'Campos faltantes en el documento', example: ['fecha_hechos', 'numero_expediente'] })
  @IsArray()
  @IsOptional()
  camposFaltantes?: string[];

  @ApiPropertyOptional({ description: 'Variables de plantilla no reemplazadas', example: ['{{nombre_juez}}', '{{numero_radicado}}'] })
  @IsArray()
  @IsOptional()
  variablesNoReemplazadas?: string[];

  @ApiPropertyOptional({ description: 'Acciones disponibles para el usuario', example: ['editar', 'aprobar', 'rechazar'] })
  @IsArray()
  @IsOptional()
  accionesDisponibles?: string[];

  @ApiPropertyOptional({ description: 'Recomendacion final del analisis', example: 'Se recomienda revisar los hallazgos antes de aprobar' })
  @IsString()
  @IsOptional()
  recomendacionFinal?: string;
}
