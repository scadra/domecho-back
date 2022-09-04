import { BadRequestException, Injectable } from '@nestjs/common';
import { NewProvider } from 'src/devices/models/new-provider.interface';
import { ConfigFlux } from 'src/flux/models/config-flux.type';
import { ProviderEnum } from 'src/providers/enums/providers.enum';
import { Flow } from '../models/flow.interface';
import { GlobalNode } from '../models/nodes.type';
import { TadoNodeService } from './impl/tado.node';

@Injectable()
export class NodeMapper {
  constructor(private tadoNode: TadoNodeService) {}

  getConfigNode(newProvider: NewProvider): ConfigFlux {
    switch (newProvider.provider) {
      case ProviderEnum.Tado:
        const config = this.tadoNode.getConfig();
        config.credentials.username = newProvider.credentials.username;
        config.credentials.password = newProvider.credentials.password;
        return config;
      default:
        this.missingProvider();
    }
  }

  async getNodes(newProvider: NewProvider, flow?: Flow): Promise<GlobalNode[]> {
    switch (newProvider.provider) {
      case ProviderEnum.Tado:
        return this.tadoNode.buildFlow(flow);
      default:
        this.missingProvider();
    }
  }

  async getInitNodes(
    newProvider: NewProvider,
    flow?: Flow,
  ): Promise<GlobalNode[]> {
    switch (newProvider.provider) {
      case ProviderEnum.Tado:
        return this.tadoNode.initFlow(flow);
      default:
        this.missingProvider();
    }
  }

  private missingProvider(): void {
    throw new BadRequestException('Missing type of provider');
  }
}
