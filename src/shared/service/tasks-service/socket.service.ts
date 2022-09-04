import { Injectable, Logger } from '@nestjs/common';
import {
  EventListener,
  InjectIoClientProvider,
  IoClient,
  OnConnect,
} from 'nestjs-io-client';
import { DevicesMapperService } from 'src/devices/devices-mapper.service';
import { DevicesService } from 'src/devices/devices.service';
import { DeviceDto } from 'src/devices/models/device.model';
import { EventSocket } from './enum/event.enum';
@Injectable()
export class SocketService {
  private readonly logger = new Logger(SocketService.name);

  constructor(
    private readonly devicesService: DevicesService,
    private readonly devicesMapperService: DevicesMapperService,
    @InjectIoClientProvider()
    private readonly io: IoClient,
  ) {}

  @OnConnect()
  connect() {
    console.info('The connection is established.');
  }

  @EventListener(EventSocket.STATEDEVICE)
  async stateDevice(data: DeviceDto) {
    this.logger.log('Receive update for: ' + data.id);
    const device = await this.devicesService.getDeviceByName(data.id as string);
    this.devicesMapperService.mapPropertiesData(device, data);
    await this.devicesService.updateDevice(device.deviceId, device);
    this.logger.log('Send to UI update for: ' + device.name);
    this.io.emit(EventSocket.UPDATEDEVICES, device);
  }
}
