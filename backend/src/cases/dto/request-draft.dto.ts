import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '../../documents/dto/create-document.dto';

export class RequestDraftDto {
  @ApiProperty({
    description: 'Tipo de documento a redactar',
    enum: DocumentType,
    example: DocumentType.TUTELA,
  })
  @IsNotEmpty({ message: 'El tipo de documento es requerido' })
  @IsEnum(DocumentType, { message: 'El tipo de documento no es válido' })
  documentType: DocumentType;
}
