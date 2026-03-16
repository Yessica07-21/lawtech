import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum DocumentType {
  TUTELA = 'tutela',
  DERECHO_PETICION = 'derecho_peticion',
  ANEXO = 'anexo',
  ACTA_CONCILIACION = 'acta_conciliacion',
  DEMANDA_EJECUTIVA = 'demanda_ejecutiva',
  DEMANDA_ORDINARIA_ADMINISTRATIVA = 'demanda_ordinaria_administrativa',
  DEMANDA_ORDINARIA_CIVIL = 'demanda_ordinaria_civil',
  DENUNCIA_PENAL = 'denuncia_penal',
  OTROS = 'otros',
}

export enum DocumentStatus {
  BORRADOR = 'borrador',
  EN_REVISION = 'en_revision',
  FINAL = 'final',
}

export class CreateDocumentDto {
  @ApiProperty({
    description: 'ID del caso asociado al documento',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  caseId: string;

  @ApiProperty({
    description: 'Tipo de documento',
    enum: DocumentType,
    example: DocumentType.TUTELA,
  })
  @IsNotEmpty()
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @ApiProperty({
    description: 'Título del documento',
    example: 'Acción de Tutela - Juan Pérez',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Estado del documento',
    enum: DocumentStatus,
    example: DocumentStatus.BORRADOR,
  })
  @IsNotEmpty()
  @IsEnum(DocumentStatus)
  status: DocumentStatus;
}
