import { Injectable } from '@nestjs/common';
import { InjectIoClientProvider, IoClient, OnConnect } from 'nestjs-io-client';

@Injectable()
export class SocketClientService {
  constructor(
    @InjectIoClientProvider()
    private readonly io: IoClient,
  ) {}

  emit(topic: string, message: string) {
    this.io.emit(topic, message);
  }
}
