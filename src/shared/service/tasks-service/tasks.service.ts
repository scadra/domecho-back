import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DevicesService } from 'src/devices/devices.service';
import { NoderedFlowService } from 'src/node-red/node-red-flow.service';
import { NoderedHttpService } from 'src/node-red/node-red-http.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly noderedHttpService: NoderedHttpService,
    private readonly noderedFlowService: NoderedFlowService,
    private readonly devicesService: DevicesService,
  ) {}

  @Cron(CronExpression.EVERY_2_HOURS)
  async updateRestEntities() {
    this.logger.debug('Update rest schema from nodered');
    const token = await this.noderedHttpService.getToken();
    await this.noderedFlowService.getFlowsAndSave(token);
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async getStates() {
    this.logger.debug('Checking state in Db');
    await this.devicesService.getDevicesState();
  }
}
