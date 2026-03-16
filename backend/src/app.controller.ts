import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './common/decorators/public.decorator';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public() // ← Endpoint público para health checks
  @Get('health')
  @ApiOperation({ summary: 'Verificar el estado del servidor' })
  @ApiResponse({ status: 200, description: 'El servidor está funcionando correctamente' })
  getHealth() {
    return this.appService.getHealth();
  }
}
