import { HttpModule } from '@nestjs/axios';
import { forwardRef, Module } from '@nestjs/common';
import { FluxModule } from 'src/flux/flux.module';
import { NodeRedModule } from 'src/node-red/node-red.module';
import { RoomsModule } from 'src/rooms/rooms.module';
import { DevicesMapperService } from './devices-mapper.service';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';

@Module({
  imports: [
    HttpModule,
    RoomsModule,
    FluxModule,
    forwardRef(() => NodeRedModule),
  ],
  providers: [DevicesService, DevicesMapperService],
  controllers: [DevicesController],
  exports: [DevicesService, DevicesMapperService],
})
export class DevicesModule {}
