import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  health() {
    return { name: 'Food Delivery API', status: 'ok', version: '1.0.0' };
  }
}
