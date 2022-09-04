/* eslint-disable @typescript-eslint/no-var-requires */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { IoClientModule } from 'nestjs-io-client';
//Module
import { RoomsModule } from './rooms/rooms.module';
import { DevicesModule } from './devices/devices.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DataServicesModule } from './shared/service/data-service/data-service.module';
import { NodeRedModule } from './node-red/node-red.module';
import { FluxModule } from './flux/flux.module';
import { TasksModule } from './shared/service/tasks-service/tasks.module';
//Service
import { AppService } from './app.service';
import { TasksService } from './shared/service/tasks-service/tasks.service';

//Controller
import { AppController } from './app.controller';
import { ProvidersModule } from './providers/providers.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    MongooseModule.forRoot(
      'mongodb://domecho-adm:%40Mmjk4Y8Yj8N@localhost:27018/domecho?authSource=admin',
      {
        connectionFactory: (connection) => {
          connection.plugin(require('mongoose-autopopulate'));
          return connection;
        },
      },
    ),
    DevicesModule,
    AuthModule,
    UsersModule,
    RoomsModule,
    DataServicesModule,
    NodeRedModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    FluxModule,
    TasksModule,
    HttpModule,
    ProvidersModule,
    ScheduleModule.forRoot(),
    IoClientModule.forRoot({
      uri: process.env.SOCKETIO_SERVER,
    }),
  ],
  controllers: [AppController],
  providers: [AppService, TasksService],
})
export class AppModule {}
