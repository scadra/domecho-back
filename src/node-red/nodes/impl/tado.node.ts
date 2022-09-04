import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigType } from 'src/node-red/enums/config.enum';
import { ConfigFlux } from 'src/flux/models/config-flux.type';
import { Credentials } from 'src/shared/models/credential.type';
import { Node } from '../node.interface';
import { v4 as uuidv4 } from 'uuid';
import { AbstractNode } from '../Node.abstract';
import { GlobalNode, TadoNode } from 'src/node-red/models/nodes.type';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { NodesService } from 'src/flux/nodes.service';
import { Flow } from 'src/node-red/models/flow.interface';
import { InjectIoClientProvider, IoClient } from 'nestjs-io-client';
import { EventSocket } from 'src/shared/service/tasks-service/enum/event.enum';
import { CurrentTado } from 'src/node-red/models/tado.type';
import { ProviderRoutes } from 'src/node-red/models/config.interface';
import { ProvidersService } from 'src/providers/providers.service';
import { Url } from 'src/providers/models/prodiver.type';

@Injectable()
export class TadoNodeService extends AbstractNode implements Node {
  constructor(
    private httpService: HttpService,
    private nodesService: NodesService,
    private providerService: ProvidersService,
    @InjectIoClientProvider()
    private readonly io: IoClient,
  ) {
    super();
  }

  config = {
    id: uuidv4(),
    type: ConfigType.TADO,
    name: 'tado-home',
    credentials: { password: '', username: '' },
  };

  getConfig(): Omit<ConfigFlux, 'credentials'> & Credentials {
    return this.config;
  }

  getNode(): GlobalNode {
    return this.node;
  }

  setPassword(password: string) {
    this.config.credentials.password = password;
  }

  setUsername(username: string) {
    this.config.credentials.username = username;
  }

  async initFlow(flow?: Flow): Promise<GlobalNode[]> {
    return this.getFlow(flow, 'init');
  }

  async buildFlow(flow?: Flow): Promise<GlobalNode[]> {
    this.io.emit(EventSocket.ADDPROVIDER, `⌛ Try to connect to Tado`);
    const data = await this.getCurrentUser();

    const flows = await this.getFlow(flow, 'flows');
    const homeId = await this.getHomeId(flows, data);
    this.io.emit(EventSocket.ADDPROVIDER, `✔️ Home find with ID: ${homeId}`);
    await this.saveFlow();
    return flows;
  }

  async saveFlow(): Promise<void> {
    const routes = await this.getRoutes();
    const urls = [] as Url[];
    Object.keys(routes).forEach((key) => {
      urls.push({
        type: key,
        url: routes[key],
      });
    });
    const provider = {
      name: 'tado',
      urls,
      config: this.config.id,
    };
    this.io.emit(EventSocket.ADDPROVIDER, `⌛ Saving provider routes`);
    await this.providerService.addProvider(provider);
    this.io.emit(EventSocket.ADDPROVIDER, `✔️ Saving provider routes`);
  }

  private async getCurrentUser(): Promise<CurrentTado> {
    try {
      const result = await firstValueFrom(
        this.httpService.get(`${process.env.NODE_RED_URL}/tado/current`),
      );
      this.io.emit(EventSocket.ADDPROVIDER, `✔️ Connected to Tado`);
      return result.data;
    } catch (ex) {
      this.io.emit(
        EventSocket.ADDPROVIDER,
        `❌ Failed to connect to Tado, check your credentials`,
      );
      console.log(ex.message);
      throw new BadRequestException('Failed to connect to Tado');
    }
  }
  private async getHomeId(
    flows: GlobalNode[],
    data: CurrentTado,
  ): Promise<string> {
    let homeId = null;

    flows.forEach((element: TadoNode) => {
      if (data.homes.length === 0) {
        this.io.emit(
          EventSocket.ADDPROVIDER,
          `❌ Your tado is not configured, please do this provider`,
        );
        throw new BadRequestException(
          'Your tado is not configured, please do this provider',
        );
      }

      homeId = data.homes[0].id;
      element.homeId = homeId;
    });
    return homeId;
  }

  async getFlow(flow: Flow, property: string): Promise<GlobalNode[]> {
    const result = await firstValueFrom(
      this.httpService.get(process.env.TADO_FLOW),
    );
    this.nodesService.adaptAxis(flow.nodes, result.data[property]);
    result.data[property].forEach((element: GlobalNode) => {
      if (flow.configs.length > 0) {
        const result = flow.configs.find(
          (tadoConfig) => tadoConfig.type === ConfigType.TADO,
        );
        this.nodesService.adaptProperty(element, 'configName', result.id);
      }
    });
    return result.data[property];
  }

  async getRoutes(): Promise<ProviderRoutes> {
    const result = await firstValueFrom(
      this.httpService.get(process.env.TADO_FLOW),
    );
    return result.data.routes;
  }
}
