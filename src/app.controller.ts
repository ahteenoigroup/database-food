import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/auth.decorators';

@Controller()
export class AppController {
  @Get()
  @Public()
  health() {
    return { name: 'Food Delivery API', status: 'ok', version: '1.0.0' };
  }
}
