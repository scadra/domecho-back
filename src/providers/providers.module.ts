import { forwardRef, Module } from '@nestjs/common';
import { DevicesModule } from 'src/devices/devices.module';
import { FluxModule } from 'src/flux/flux.module';
import { NodeRedModule } from 'src/node-red/node-red.module';
import { RoomsModule } from 'src/rooms/rooms.module';
import { ProvidersController } from './providers.controller';
import { ProvidersService } from './providers.service';

@Module({
  imports: [
    forwardRef(() => NodeRedModule),
    FluxModule,
    forwardRef(() => DevicesModule),
    RoomsModule,
  ],
  providers: [ProvidersService],
  controllers: [ProvidersController],
  exports: [ProvidersService],
})
export class ProvidersModule {}
