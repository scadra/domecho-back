import { Global, Module } from '@nestjs/common';
import { DevicesModule } from 'src/devices/devices.module';
import { NodeRedModule } from 'src/node-red/node-red.module';
import { SocketClientService } from './socket-client.service';
import { SocketService } from './socket.service';
import { TasksService } from './tasks.service';

@Global()
@Module({
  imports: [NodeRedModule, DevicesModule],
  providers: [SocketService, SocketClientService, TasksService],
  exports: [TasksService, SocketService, SocketClientService],
})
export class TasksModule {}
