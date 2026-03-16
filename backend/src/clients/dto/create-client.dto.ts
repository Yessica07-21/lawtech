import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({
    description: 'Nombre completo del cliente',
    example: 'Juan Pérez',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Número de documento (cédula/NIT)',
    example: '1234567890',
  })
  @IsNotEmpty()
  @IsString()
  documentId: string;

  @ApiProperty({
    description: 'Correo electrónico del cliente',
    example: 'juan.perez@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Número de teléfono del cliente',
    example: '+57 300 123 4567',
  })
  @IsNotEmpty()
  @IsString()
  phone: string;
}
