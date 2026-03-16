import { IsString, IsUUID, IsNotEmpty, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTimelineEventDto {
  @ApiProperty({
    description: 'ID del caso al que pertenece el evento',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  caseId: string;

  @ApiProperty({
    description: 'Tipo de evento (ej: audiencia, notificacion, presentacion, resolucion)',
    example: 'audiencia',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Descripción del evento',
    example: 'Audiencia de conciliación programada para el 20 de enero de 2024',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({
    description: 'Metadatos adicionales del evento en formato JSON',
    example: { fecha: '2024-01-20', hora: '10:00', lugar: 'Juzgado 5 Civil' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
