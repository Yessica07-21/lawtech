import { IsString, IsUUID, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNoteDto {
  @ApiProperty({
    description: 'ID del caso al que pertenece la nota',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  caseId: string;

  @ApiProperty({
    description: 'ID del usuario que crea la nota',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'Contenido de la nota',
    example: 'Revisar los documentos adjuntos antes de la audiencia del próximo martes',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}
