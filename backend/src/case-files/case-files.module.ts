import { Module } from '@nestjs/common';
import { CaseFilesController } from './case-files.controller';
import { CaseFilesService } from './case-files.service';
import { S3Service } from '../common/services/s3.service';

@Module({
  controllers: [CaseFilesController],
  providers: [CaseFilesService, S3Service],
  exports: [CaseFilesService],
})
export class CaseFilesModule {}
