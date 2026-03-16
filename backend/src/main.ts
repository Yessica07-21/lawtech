import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Obtener el servicio de configuración
  const configService = app.get(ConfigService);

  // Configurar CORS
  const corsOrigin = configService.get('CORS_ORIGIN') || 'http://localhost:3001';
  const allowedOrigins = corsOrigin.split(',').map((origin: string) => origin.trim());

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Configurar prefijo global para las rutas API
  app.setGlobalPrefix('api/v1');

  // Configurar filtro de excepciones global
  app.useGlobalFilters(new AllExceptionsFilter());

  // Configurar pipes de validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no definidas en el DTO
      forbidNonWhitelisted: true, // Lanza error si hay propiedades no permitidas
      transform: true, // Transforma los payloads a instancias de DTO
      transformOptions: {
        enableImplicitConversion: true, // Convierte tipos automáticamente
      },
    }),
  );

  // Configurar Swagger/OpenAPI
  const config = new DocumentBuilder()
    .setTitle('WAIAS API')
    .setDescription('API para el sistema de generación de documentos legales WAIAS')
    .setVersion('1.0')
    .addTag('health', 'Endpoints de salud del sistema')
    .addTag('users', 'Gestión de usuarios')
    .addTag('clients', 'Gestión de clientes')
    .addTag('cases', 'Gestión de casos legales')
    .addTag('documents', 'Gestión de documentos')
    .addTag('case-files', 'Gestión de archivos de casos')
    .addTag('document-versions', 'Gestión de versiones de documentos')
    .addTag('facts', 'Gestión de hechos de casos')
    .addTag('notes', 'Gestión de notas de casos')
    .addTag('timeline-events', 'Gestión de eventos de línea de tiempo')
    .addTag('notifications', 'Gestión de notificaciones y webhooks n8n')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document, {
    customSiteTitle: 'WAIAS API Documentation',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  // Obtener el puerto de las variables de entorno
  const port = configService.get('PORT') || 3000;

  await app.listen(port);
  console.log(`🚀 Aplicación corriendo en: http://localhost:${port}/api/v1`);
  console.log(`📚 Documentación Swagger disponible en: http://localhost:${port}/api/v1/docs`);
}

bootstrap();
