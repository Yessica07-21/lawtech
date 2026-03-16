import { IsString, IsUUID, IsBoolean, IsInt, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFactDto {
  @ApiProperty({
    description: 'ID del caso al que pertenece el hecho',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  caseId: string;

  @ApiPropertyOptional({
    description: 'ID del archivo del caso relacionado (opcional)',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsOptional()
  @IsUUID()
  caseFileId?: string;

  @ApiProperty({
    description: 'Contenido del hecho',
    example: 'El demandante presentó la queja el día 15 de enero de 2024',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Tipo de hecho',
    enum: ['hecho', 'fecha', 'nombre', 'pretension', 'contexto'],
    example: 'hecho',
  })
  @IsIn(['hecho', 'fecha', 'nombre', 'pretension', 'contexto'])
  type: string;

  @ApiPropertyOptional({
    description: 'Indica si el hecho es relevante para el caso',
    default: true,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isRelevant?: boolean;

  @ApiProperty({
    description: 'Orden del hecho dentro del caso',
    example: 1,
  })
  @IsInt()
  order: number;
}
