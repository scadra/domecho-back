import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/setup')
  async setup(): Promise<void> {
    const initialized = await this.appService.setupExist();
    if (!initialized) await this.appService.setup();
  }
}
