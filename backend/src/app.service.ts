import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      message: 'WAIAS Backend API is running',
      timestamp: new Date().toISOString(),
    };
  }
}
