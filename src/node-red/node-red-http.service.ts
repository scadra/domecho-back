import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { DeviceDto, StateDevice } from 'src/devices/models/device.model';
import { Auth } from 'src/node-red/models/auth.interface';
import { Token } from 'src/node-red/models/token.interface';

@Injectable()
export class NoderedHttpService {
  constructor(private readonly httpService: HttpService) {}

  async getDevices(): Promise<DeviceDto[]> {
    const { data } = await firstValueFrom(
      this.httpService.get(`${process.env.NODE_RED_URL}/devices`),
    );
    return data;
  }

  async getToken(): Promise<Token> {
    const { data } = await firstValueFrom(
      this.httpService.post(
        `${process.env.NODE_RED_URL}/auth/token`,
        new Auth(),
      ),
    );
    return data;
  }

  async getByUrl(url: string, token: Token): Promise<unknown> {
    const { data } = await firstValueFrom(
      this.httpService.get(
        `${process.env.NODE_RED_URL}${url}`,
        this.getHeader(token),
      ),
    );
    return data;
  }

  async getManyByUrl(url: string, token: Token): Promise<unknown[]> {
    const { data } = await firstValueFrom(
      this.httpService.get(
        `${process.env.NODE_RED_URL}${url}`,
        this.getHeader(token),
      ),
    );
    return data;
  }

  getHeader(token: Token): unknown {
    return {
      headers: {
        Authorization: `Bearer ${token.access_token}`,
      },
    };
  }

  async getState(name: string, token: Token): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.get(
          `${process.env.NODE_RED_URL}/device/${name}`,
          this.getHeader(token),
        ),
      );
    } catch {
      console.error('No route found for device: ' + name);
    }
  }

  async setState(newState: StateDevice, token: Token): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.post(
          `${process.env.NODE_RED_URL}/device/${newState.id}`,
          newState,
          this.getHeader(token),
        ),
      );
    } catch {
      console.error('No route found for device: ' + newState.id);
    }
  }
}
