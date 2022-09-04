//Dependencies
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
//Models
import { Device } from './schemas/device.schema';
import { DeviceDto } from './models/device.model';
import { DeviceVM } from './models/device-vm.model';
//Servcice
import { RoomsService } from 'src/rooms/rooms.service';
import { IDataServices } from 'src/shared/service/data-service/data.service';
//Util
import { NameUtil } from './utils/name.util';
import { NoderedFlowService } from 'src/node-red/node-red-flow.service';
import { GlobalNode } from 'src/node-red/models/nodes.type';
import { NodesService } from 'src/flux/nodes.service';
import { DevicesService } from './devices.service';
import { LinkVM, LinkDto, DeviceLinkEnum } from './models/link.model';
import { Link } from './schemas/link.schema';
import { StateDto } from './models/state.model';

@Injectable()
export class DevicesMapperService {
  constructor(
    private readonly dataService: IDataServices,
    @Inject(forwardRef(() => NoderedFlowService))
    private readonly roomService: RoomsService,
    private readonly nodeService: NodesService,
    @Inject(forwardRef(() => DevicesService))
    private readonly devicesServices: DevicesService,
  ) {}

  async mapDevices(data: DeviceDto[]): Promise<DeviceVM[]> {
    const devices = [] as DeviceVM[];
    for (const item of data) {
      await new Promise(async (resolve) => {
        let itemToSave = {} as DeviceDto;
        const existingDevice = await this.devicesServices.getDeviceByName(
          item.name,
        );
        if (existingDevice) {
          itemToSave = existingDevice;
          itemToSave.name = item.name;
          itemToSave.friendly_name = item.friendly_name;
          itemToSave.linksDto = existingDevice.links;
        } else {
          itemToSave = item;
          itemToSave.id = uuidv4();
          itemToSave.deviceId = uuidv4();
        }
        await this.mapStateForlinkedDevice(itemToSave);
        const devicedb = await this.devicesServices.saveOrUpdateDevice(
          itemToSave,
        );
        await this.adaptRoomForDevice(devicedb);

        devices.push(new DeviceVM(devicedb, item));
        resolve('end');
      });
    }
    return devices;
  }

  async adaptRoomForDevice(devicedb: Device): Promise<void> {
    const roomName = NameUtil.getRoom(devicedb.friendly_name);
    //get Room if exist
    const rooms = await this.dataService.rooms.find({});
    let room = rooms.find(
      (item) => item.name.toUpperCase() === roomName.toUpperCase(),
    );
    if (!room) {
      room = await this.dataService.rooms.create({
        roomId: uuidv4(),
        name: roomName,
        devices: [devicedb],
      });
    } else if (
      !room.devices.some((device) => device.deviceId === devicedb.deviceId)
    ) {
      await this.roomService.updateDeviceInRoom(devicedb, room, rooms);
    }
  }

  mapDevicesToNode(devices: DeviceDto[], models: GlobalNode[]): GlobalNode[] {
    let mappedModels = [];
    let clonedModels = JSON.parse(JSON.stringify(models));
    devices.forEach((device: DeviceDto) => {
      clonedModels.forEach((model) => {
        this.nodeService.adaptNodeByKey(model, '${id}', device.name);
        this.nodeService.adaptNodeByKey(model, '${name}', device.friendly_name);
      });
      mappedModels = mappedModels.concat(clonedModels);
      clonedModels = JSON.parse(JSON.stringify(models));
    });
    return mappedModels;
  }

  mapPropertiesData(deviceDb: Device, deviceNew: Device) {
    for (const key in deviceDb) {
      if (deviceNew[key] && key !== 'id' && key !== '_id') {
        deviceDb[key] = deviceNew[key];
      }
    }
    return deviceDb;
  }

  async mapLinkVMToDto(link: LinkVM) {
    const newLink = {} as LinkDto;
    newLink.source = await this.dataService.devices.findOne({
      name: link.source.deviceId,
    });
    newLink.target = await this.dataService.devices.findOne({
      name: link.target.deviceId,
    });
    newLink.type = link.type;
    newLink.linkId = link.linkId;
    return newLink;
  }

  async mapStateForlinkedDevice(device: DeviceDto) {
    let masterDevice;
    if (device.linksDto && device.linksDto.length > 0) {
      masterDevice = device.linksDto.find(
        (link) => link.type === DeviceLinkEnum.DEPENDS,
      )?.target;
    }

    if (masterDevice) {
    }

    return device;
  }

  mapStateOnly(deviceTarget: Device, deviceSource: Device) {
    const statesProperties = Object.keys(StateDto.prototype);
    for (const property in deviceTarget) {
    }
  }
}
