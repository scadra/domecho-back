import { Injectable } from '@nestjs/common';
import { Device } from 'src/devices/schemas/device.schema';
import { IDataServices } from 'src/shared/service/data-service/data.service';
import { RoomDto } from './models/room.model';
import { Room } from './schemas/room.schema';

@Injectable()
export class RoomsService {
  constructor(private readonly dataService: IDataServices) {}

  async getRoomByDevice(deviceId: string, roomsProvided?: Room[]) {
    const rooms = roomsProvided
      ? roomsProvided
      : await this.dataService.rooms.find();

    return rooms.find((item) =>
      item.devices.some((device) => device.deviceId === deviceId),
    );
  }

  async updateDeviceInRoom(
    devicedb: Device,
    room: Room,
    rooms: Room[],
  ): Promise<void> {
    const previousRoom = await this.getRoomByDevice(devicedb.deviceId, rooms);
    let devices = room.devices;
    devices.push(devicedb);
    await this.dataService.rooms.findOneAndUpdate(
      {
        roomId: room.roomId,
      },
      {
        devices,
      },
    );
    if (previousRoom) {
      devices = previousRoom.devices.filter(
        (device: Device) => device.deviceId !== devicedb.deviceId,
      );
      await this.dataService.rooms.findOneAndUpdate(
        {
          roomId: previousRoom.roomId,
        },
        {
          devices,
        },
      );
    }
  }

  async updateRoomByDto(
    roomId: string,
    roomUpdates: Partial<RoomDto>,
  ): Promise<Room> {
    return this.dataService.rooms.findOneAndUpdate({ roomId }, roomUpdates);
  }

  async updateRoom(roomId: string, roomUpdates: Partial<Room>): Promise<Room> {
    return this.dataService.rooms.findOneAndUpdate({ roomId }, roomUpdates);
  }

  async saveRoom(roomDto: Partial<RoomDto>): Promise<Room> {
    return this.dataService.rooms.create(roomDto);
  }

  async saveOrUpdateRoom(item: RoomDto): Promise<Room> {
    const roomsDb = await this.dataService.rooms.find({});
    let roomdb = roomsDb.find(
      (db) => db.name.toUpperCase() === item.name.toUpperCase(),
    );
    if (!roomdb) {
      roomdb = await this.saveRoom(item);
    } else if (roomdb.name !== item.name) {
      roomdb = await this.updateRoomByDto(item.roomId, item);
    }
    return roomdb;
  }
}
