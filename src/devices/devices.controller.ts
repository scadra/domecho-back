import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { DevicesMapperService } from './devices-mapper.service';
import { DevicesService } from './devices.service';
import { DeviceVM } from './models/device-vm.model';
import { StateDevice } from './models/device.model';
import { DeviceLinkEnum, LinkVM } from './models/link.model';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  async getDevices(): Promise<DeviceVM[]> {
    return this.devicesService.getDevices();
  }

  @Get('/state')
  async getDevicesState(): Promise<void> {
    await this.devicesService.getDevicesState();
  }

  @Post('/state')
  async postDeviceState(@Body() newState: StateDevice): Promise<void> {
    await this.devicesService.postDeviceState(newState);
  }

  @Get('/links')
  async getLinks(): Promise<LinkVM[]> {
    return this.devicesService.getLinks();
  }

  @Post('/links')
  async updateLinksDevice(@Body() device: DeviceVM): Promise<void> {
    const dbDevice = await this.devicesService.getDeviceByName(device.deviceId);

    const linkToDelete = device.links.filter(
      (link) => link.type === DeviceLinkEnum.DELETED,
    );
    const links = [];
    await Promise.all(
      device.links.map(async (link) => {
        if (link.type !== DeviceLinkEnum.DELETED)
          links.push(await this.devicesService.addOrUpdateLink(link));
      }),
    );
    await Promise.all(
      linkToDelete.map(async (link) => {
        await this.devicesService.deleteLink(link);
      }),
    );
    dbDevice.links = links;
    await this.devicesService.saveDevice(dbDevice);
  }
}
