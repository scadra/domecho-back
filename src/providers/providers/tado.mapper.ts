import { DeviceDto } from 'src/devices/models/device.model';
import { RoomDto } from 'src/rooms/models/room.model';
import {
  TadoDevice,
  TadoDevices,
  TadoRoom,
  TadoRooms,
} from '../models/tado.type';
import { IProviderMapper } from './provider.mapper';

export class TadoMapper implements IProviderMapper {
  mapRooms(rooms: TadoRooms[]): RoomDto[] {
    const roomsDto = [] as RoomDto[];
    rooms.forEach((room: TadoRooms) => {
      roomsDto.push({
        roomId: room.id.toString(),
        name: room.name,
        devices: this.mapDevices(room.devices, room.name),
      } as RoomDto);
    });

    return roomsDto;
  }

  mapRoom(room: TadoRoom, roomDto: RoomDto): RoomDto {
    if (roomDto.devices.length > 0) {
      roomDto.devices[0].temperature = room.setting.temperature
        ? room.setting.temperature.celsius
        : null;
      roomDto.devices[0].celsius =
        room.sensorDataPoints.insideTemperature.celsius;
      roomDto.devices[0].fahrenheit =
        room.sensorDataPoints.insideTemperature.fahrenheit;
      roomDto.devices[0].humidity = room.sensorDataPoints.humidity.percentage;
    }
    return roomDto;
  }

  mapDevices(devices: TadoDevices[], customName?: string): DeviceDto[] {
    const devicesDto = [] as DeviceDto[];
    devices.forEach((device: TadoDevices) => {
      devicesDto.push({
        id: device.serialNo,
        deviceId: device.serialNo,
        friendly_name: `valve-${customName}`,
        name: device.serialNo,
      } as DeviceDto);
    });
    return devicesDto;
  }

  mapDevice(device: TadoDevice, deviceDto?: DeviceDto): DeviceDto {
    return deviceDto;
  }

  mapData(rooms: RoomDto[], devices: DeviceDto[]): RoomDto[] {
    rooms.forEach((room: RoomDto) => {
      devices = devices.map((device) => {
        const provider = device.provider;
        const roomDevice = room.devices.find(
          (completeDevice) => completeDevice.id === device.id,
        );
        if (roomDevice) {
          device = roomDevice;
          device.provider = provider;
        }
        return device;
      });
    });
    return rooms;
  }
}
