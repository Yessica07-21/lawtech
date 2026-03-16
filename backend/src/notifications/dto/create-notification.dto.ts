import { IsString, IsUUID, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateNotificationDto {
  @ApiProperty({ description: 'ID del usuario destinatario', example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'Tipo de notificacion', example: 'document_completed' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Titulo de la notificacion', example: 'Documento generado exitosamente' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Mensaje de la notificacion', example: 'El documento de tutela ha sido generado y esta listo para revision' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ description: 'ID del recurso relacionado (caso, documento, etc.)', example: '550e8400-e29b-41d4-a716-446655440001' })
  @IsUUID()
  @IsOptional()
  relatedId?: string;

  @ApiPropertyOptional({ description: 'Tipo del recurso relacionado', example: 'case' })
  @IsString()
  @IsOptional()
  relatedType?: string;

  @ApiPropertyOptional({ description: 'Metadata adicional en formato JSON', example: { documentType: 'tutela' } })
  @IsObject()
  @IsOptional()
  metadata?: any;
}
