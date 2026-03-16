import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { CasesModule } from './cases/cases.module';
import { DocumentsModule } from './documents/documents.module';
import { CaseFilesModule } from './case-files/case-files.module';
import { DocumentVersionsModule } from './document-versions/document-versions.module';
import { AuthModule } from './auth/auth.module';
import { FactsModule } from './facts/facts.module';
import { NotesModule } from './notes/notes.module';
import { TimelineEventsModule } from './timeline-events/timeline-events.module';
import { NotificationsModule } from './notifications/notifications.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    // Configuración global de variables de entorno
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Módulo de Prisma
    PrismaModule,
    // Módulos de dominio
    UsersModule,
    ClientsModule,
    CasesModule,
    DocumentsModule,
    CaseFilesModule,
    DocumentVersionsModule,
    AuthModule,
    FactsModule,
    NotesModule,
    TimelineEventsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Guard global de JWT - Protege todos los endpoints por defecto
    // Los endpoints públicos deben usar el decorator @Public()
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
