import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Device, DeviceSchema } from 'src/devices/schemas/device.schema';
import { Link, LinkSchema } from 'src/devices/schemas/link.schema';
import { Flux, FluxSchema } from 'src/flux/schemas/flux.schema';
import {
  Provider,
  ProviderSchema,
} from 'src/providers/schemas/provider.schema';
import { Url, UrlSchema } from 'src/providers/schemas/url.schema';
import { Room, RoomSchema } from 'src/rooms/schemas/room.schema';
import { User, UserSchema } from 'src/users/schemas/user.schema';
import { IDataServices } from '../data-service/data.service';
import { MongoDataServices } from './mongo-data.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Room.name, schema: RoomSchema },
      { name: Flux.name, schema: FluxSchema },
      { name: Url.name, schema: UrlSchema },
      { name: Provider.name, schema: ProviderSchema },
      { name: Link.name, schema: LinkSchema },
    ]),
  ],
  providers: [
    {
      provide: IDataServices,
      useClass: MongoDataServices,
    },
  ],
  exports: [IDataServices],
})
export class MongoDataServicesModule {}
