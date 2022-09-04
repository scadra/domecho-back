import { DeviceDto } from 'src/devices/models/device.model';
import { RoomDto } from 'src/rooms/models/room.model';

export interface IProviderMapper {
  mapDevices(devices: unknown[], customName?: string): DeviceDto[];
  mapRooms(rooms: unknown[]): RoomDto[];
  mapRoom(device: unknown, roomDto: RoomDto): RoomDto;
  mapDevice(device: unknown, deviceDto?: DeviceDto): DeviceDto;
  mapData(rooms: RoomDto[], devices: DeviceDto[]): RoomDto[];
}
