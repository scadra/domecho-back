//Dependencies
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
//Models
import { Device } from './schemas/device.schema';
import { DeviceDto, StateDevice } from './models/device.model';
import { DeviceVM } from './models/device-vm.model';
//Servcice
import { IDataServices } from 'src/shared/service/data-service/data.service';
//Util
import { NoderedHttpService } from 'src/node-red/node-red-http.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { NoderedFlowService } from 'src/node-red/node-red-flow.service';
import { GlobalNode } from 'src/node-red/models/nodes.type';
import { ProviderEnum } from 'src/providers/enums/providers.enum';
import { Provider } from 'src/providers/schemas/provider.schema';
import { Token } from 'src/node-red/models/token.interface';
import { DevicesMapperService } from './devices-mapper.service';
import { DeviceLinkEnum, LinkVM, LinkDto } from './models/link.model';
import { Link } from './schemas/link.schema';

@Injectable()
export class DevicesService {
  constructor(
    private readonly dataService: IDataServices,
    private readonly noderedHttpService: NoderedHttpService,
    @Inject(forwardRef(() => NoderedFlowService))
    private readonly noderedFlowService: NoderedFlowService,
    private readonly httpService: HttpService,
    @Inject(forwardRef(() => DevicesMapperService))
    private readonly devicesMapperService: DevicesMapperService,
  ) {}

  async getDeviceById(deviceId: string): Promise<Device> {
    return this.dataService.devices.findOne({ deviceId });
  }

  async getDeviceByName(name: string): Promise<Device> {
    return this.dataService.devices.findOne({ name });
  }

  async getDevices(): Promise<DeviceVM[]> {
    const data = await this.noderedHttpService.getDevices();
    const token = await this.noderedHttpService.getToken();
    const models = await this.getDeviceNodeModel();
    const modelsMapped = this.devicesMapperService.mapDevicesToNode(
      data,
      models,
    );
    await this.noderedFlowService.saveOrUpdateNodes(token, modelsMapped);
    await this.devicesMapperService.mapDevices(data);
    const allDevices = await this.dataService.devices.find({});
    return this.devicesMapperService.mapDevices(allDevices);
  }

  async updateDevice(
    deviceId: string,
    deviceUpdates: Partial<DeviceDto>,
  ): Promise<Device> {
    return this.dataService.devices.findOneAndUpdate(
      { deviceId },
      deviceUpdates,
    );
  }

  async saveDevice(deviceDto: Partial<DeviceDto>): Promise<Device> {
    return this.dataService.devices.create(deviceDto);
  }

  async saveOrUpdateDevice(item: DeviceDto): Promise<Device> {
    const devicesDb = await this.dataService.devices.find({});
    let devicedb = devicesDb.find((db) => db.name === item.name);

    if (!devicedb) {
      devicedb = await this.saveDevice(item);
    } else {
      devicedb = await this.updateDevice(devicedb.deviceId, item);
    }
    return devicedb;
  }

  async getDeviceNodeModel(): Promise<GlobalNode[]> {
    const result = await firstValueFrom(
      this.httpService.get(process.env.SETUP_FLOW),
    );
    return result.data['device-model'];
  }

  async getZigbeeDevicesState(device: Device, token: Token): Promise<void> {
    await this.noderedHttpService.getState(device.name, token);
  }

  async getProviderDevicesState(
    device: Device,
    providers: Provider[],
  ): Promise<void> {
    const currentProvider = providers.find(
      (provider) => provider.name === device.provider.name,
    );
    switch (currentProvider.name) {
      case ProviderEnum.Tado:
        break;
    }
  }

  async getDevicesState(): Promise<void> {
    const devices = await this.dataService.devices.find({});
    const providers = await this.dataService.providers.find();
    const token = await this.noderedHttpService.getToken();
    await Promise.all(
      devices.map(async (device: Device) => {
        if (device.provider) {
          await this.getProviderDevicesState(device, providers);
        } else {
          await this.getZigbeeDevicesState(device, token);
        }
      }),
    );
  }

  async postDeviceState(newState: StateDevice): Promise<void> {
    const token = await this.noderedHttpService.getToken();
    await this.postDeviceStateZigbee(newState, token);
  }

  async postDeviceStateZigbee(
    newState: StateDevice,
    token: Token,
  ): Promise<void> {
    await this.noderedHttpService.setState(newState, token);
  }

  async addOrUpdateLink(link: LinkVM): Promise<void> {
    const linkDTO = await this.devicesMapperService.mapLinkVMToDto(link);
    const links = await this.dataService.links.find();
    let linkDb = null;
    if (link.linkId) {
      linkDb = await this.updateLink(links, linkDTO);
    } else {
      linkDb = await this.addLink(links, link, linkDTO);
    }
    return linkDb;
  }

  async updateLink(links: Link[], linkDTO: LinkDto): Promise<Link> {
    const existingLink = await this.dataService.links.findOne({
      id: linkDTO.linkId,
    });
    const updatedSourceLink = await this.dataService.links.findOneAndUpdate(
      { linkId: linkDTO.linkId },
      linkDTO,
    );
    const updatedTargetLink = links.find(
      (link) =>
        link.source.deviceId === existingLink.target.deviceId &&
        link.target.deviceId === existingLink.source.deviceId,
    );
    updatedTargetLink.type = this.getTypeForLink(updatedTargetLink.type);
    updatedTargetLink.source = linkDTO.target;
    await this.dataService.links.findOneAndUpdate(
      { linkId: updatedTargetLink.linkId },
      updatedTargetLink,
    );
    const device = await this.getDeviceByName(linkDTO.target.name);
    const index = device.links.findIndex(
      (linked) => linked.linkId === updatedTargetLink.linkId,
    );
    device.links[index] = updatedTargetLink;
    await this.updateDevice(device.deviceId, device);
    return updatedSourceLink;
  }

  async addLink(links: Link[], link: LinkVM, linkDTO: LinkDto): Promise<Link> {
    const existingLink = links.find(
      (exist) =>
        exist.type === link.type &&
        exist.source.name === link.source.deviceId &&
        exist.target.name === link.target.deviceId,
    );
    if (existingLink) {
      throw new BadRequestException('Link already exist !');
    } else {
      linkDTO.linkId = uuidv4();
      const newLink = await this.dataService.links.create(linkDTO);
      const linkedLink = {
        linkId: uuidv4(),
        type: this.getTypeForLink(linkDTO.type),
        target: linkDTO.source,
        source: linkDTO.target,
      };
      const newLinked = await this.dataService.links.create(linkedLink);
      const device = await this.getDeviceByName(linkDTO.target.name);
      device.links.push(newLinked);
      await this.updateDevice(device.deviceId, device);
      return newLink;
    }
  }

  async deleteLink(link: LinkVM): Promise<void> {
    const allLinks = await this.dataService.links.find();
    const target = allLinks.find(
      (existingLink) =>
        existingLink.source.name === link.target.deviceId &&
        existingLink.target.name === link.source.deviceId,
    );

    await this.dataService.links.delete({ linkId: link.linkId });
    await this.dataService.links.delete({ linkId: target.linkId });
  }

  getTypeForLink(type: string) {
    switch (type) {
      case DeviceLinkEnum.DEPENDS:
        return DeviceLinkEnum.MASTER;
      case DeviceLinkEnum.MASTER:
        return DeviceLinkEnum.DEPENDS;
      case DeviceLinkEnum.LINK:
        return DeviceLinkEnum.LINK;
    }
  }

  async getLinks(): Promise<LinkVM[]> {
    const links = (await this.dataService.links.find()) as LinkDto[];
    const linksVM = [] as LinkVM[];
    links.forEach((link) => {
      linksVM.push({
        linkId: link.linkId,
        source: new DeviceVM(link.source),
        target: new DeviceVM(link.target),
        type: link.type,
      });
    });
    return linksVM;
  }
}
