import { DeviceDto } from 'src/devices/models/device.model';

export class RoomDto {
  roomId?: string;
  name: string;
  devices?: DeviceDto[];
}
