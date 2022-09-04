import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { DevicesService } from 'src/devices/devices.service';
import { DeviceDto } from 'src/devices/models/device.model';
import { Device } from 'src/devices/schemas/device.schema';
import { Token } from 'src/node-red/models/token.interface';
import { NoderedHttpService } from 'src/node-red/node-red-http.service';
import { RoomDto } from 'src/rooms/models/room.model';
import { RoomsService } from 'src/rooms/rooms.service';
import { IDataServices } from 'src/shared/service/data-service/data.service';
import { EventSocket } from 'src/shared/service/tasks-service/enum/event.enum';
import { SocketClientService } from 'src/shared/service/tasks-service/socket-client.service';
import { ProviderEnum } from './enums/providers.enum';
import { UrlType } from './enums/url.enum';
import { NewProvider, ProviderSummary } from './models/prodiver.type';
import { IProviderMapper } from './providers/provider.mapper';
import { TadoMapper } from './providers/tado.mapper';
import { Provider } from './schemas/provider.schema';
import { Url } from './schemas/url.schema';

@Injectable()
export class ProvidersService {
  constructor(
    private readonly dataService: IDataServices,
    @Inject(forwardRef(() => NoderedHttpService))
    private readonly noderedHttpService: NoderedHttpService,
    private readonly socketClientService: SocketClientService,
    private readonly devicesService: DevicesService,
    private readonly roomsService: RoomsService,
  ) {}

  mapper: IProviderMapper = null;

  async addProvider(provider: NewProvider): Promise<Provider> {
    const urls = [] as Url[];
    await Promise.all(
      provider.urls.map(async (url) => {
        urls.push(await this.dataService.urls.create(url));
      }),
    );
    provider.urls = urls;

    return this.dataService.providers.create(provider);
  }

  async loadDataForProvider(provider: string): Promise<ProviderSummary> {
    const token = await this.noderedHttpService.getToken();
    const providerEntity = await this.getProviderByName(provider);
    this.initMapper(provider);
    const rooms = await this.getProviderRooms(providerEntity, token);
    const devices = await this.getProviderDevices(providerEntity, token);
    await this.saveProviderData(rooms, devices);
    this.socketClientService.emit(
      EventSocket.ADDPROVIDER,
      `✔️ Provider added with success`,
    );
    return {
      name: provider,
      devices: devices.length,
      rooms: rooms.length,
    };
  }

  async getProviderByName(provider: string): Promise<Provider> {
    return this.dataService.providers.findOne({ name: provider });
  }

  async getProviderDevices(
    providerEntity: Provider,
    token: Token,
  ): Promise<DeviceDto[]> {
    const deviceUrl = providerEntity.urls.find(
      (url) => url.type === UrlType.DEVICES,
    );
    if (deviceUrl) {
      this.socketClientService.emit(
        EventSocket.ADDPROVIDER,
        `⌛ Loading devices`,
      );
      let devices = await this.noderedHttpService.getManyByUrl(
        deviceUrl.url,
        token,
      );
      devices = await this.getProviderDeviceDetails(
        providerEntity,
        token,
        devices,
      );
      this.socketClientService.emit(
        EventSocket.ADDPROVIDER,
        `✔️ Devices loaded:  ${devices.length}`,
      );
      return devices as DeviceDto[];
    } else {
      throw new BadRequestException('Route for devices not found');
    }
  }

  async getProviderDeviceDetails(
    providerEntity: Provider,
    token: Token,
    devices: unknown[],
  ): Promise<DeviceDto[]> {
    const deviceIdUrl = providerEntity.urls.find(
      (url) => url.type === UrlType.DEVICEBYID,
    );
    if (deviceIdUrl) {
      devices = this.mapper.mapDevices(devices);
      await Promise.all(
        devices.map(async (device: DeviceDto) => {
          const result = await this.noderedHttpService.getByUrl(
            `${deviceIdUrl.url}?id=${device.id}`,
            token,
          );
          device = this.mapper.mapDevice(result, device);
          device.provider = providerEntity;
          return device;
        }),
      );
    }
    return devices as DeviceDto[];
  }

  async getProviderRooms(
    providerEntity: Provider,
    token: Token,
  ): Promise<RoomDto[]> {
    const roomUrl = providerEntity.urls.find(
      (url) => url.type === UrlType.ROOMS,
    );
    if (roomUrl) {
      this.socketClientService.emit(
        EventSocket.ADDPROVIDER,
        `⌛ Loading Rooms`,
      );
      let rooms = await this.noderedHttpService.getManyByUrl(
        roomUrl.url,
        token,
      );
      rooms = await this.getProviderRoomDetails(providerEntity, token, rooms);
      this.socketClientService.emit(
        EventSocket.ADDPROVIDER,
        `✔️ Rooms saved:  ${rooms.length}`,
      );
      return rooms as RoomDto[];
    } else {
      throw new BadRequestException('Route for rooms not found');
    }
  }

  async getProviderRoomDetails(
    providerEntity: Provider,
    token: Token,
    rooms: unknown[],
  ): Promise<unknown[]> {
    const roomIdUrl = providerEntity.urls.find(
      (url) => url.type === UrlType.ROOMBYID,
    );
    if (roomIdUrl) {
      rooms = this.mapper.mapRooms(rooms);
      await Promise.all(
        rooms.map(async (room: RoomDto) => {
          const result = await this.noderedHttpService.getByUrl(
            `${roomIdUrl.url}?id=${room.roomId}`,
            token,
          );
          room = this.mapper.mapRoom(result, room);
          return room;
        }),
      );
    }
    return rooms;
  }

  async saveProviderData(rooms: RoomDto[], devicesDto: DeviceDto[]) {
    const roomsMapped = this.mapper.mapData(rooms, devicesDto);
    await Promise.all(
      roomsMapped.map(async (roomMapped: RoomDto) => {
        const devices = [] as Device[];
        await Promise.all(
          roomMapped.devices.map(async (deviceDto: DeviceDto) => {
            const device = await this.devicesService.saveOrUpdateDevice(
              deviceDto,
            );
            devices.push(device);
          }),
        );
        roomMapped.devices = [];
        const room = await this.roomsService.saveOrUpdateRoom(roomMapped);
        room.devices = devices;
        this.roomsService.updateRoom(room.roomId, room);
      }),
    );
  }

  initMapper(provider: string) {
    switch (provider) {
      case ProviderEnum.Tado:
        this.mapper = new TadoMapper();
        break;
    }
  }
}
