import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { NewProvider } from 'src/devices/models/new-provider.interface';
import { FluxService } from 'src/flux/flux.service';
import { NodesService } from 'src/flux/nodes.service';
import { Flux } from 'src/flux/schemas/flux.schema';
import { Flow } from 'src/node-red/models/flow.interface';
import { Token } from 'src/node-red/models/token.interface';
import { IDataServices } from 'src/shared/service/data-service/data.service';
import { EventSocket } from 'src/shared/service/tasks-service/enum/event.enum';
import { SocketClientService } from 'src/shared/service/tasks-service/socket-client.service';
import { FlowEnum } from './enums/flow.enum';
import { GlobalNode } from './models/nodes.type';
import { NoderedHttpService } from './node-red-http.service';
import { NodeMapper } from './nodes/node-mapper.service';

@Injectable()
export class NoderedFlowService {
  constructor(
    private httpService: HttpService,
    private readonly dataService: IDataServices,
    private readonly fluxService: FluxService,
    private readonly nodeMapper: NodeMapper,
    private readonly noderedHttp: NoderedHttpService,
    private readonly socketClientService: SocketClientService,
    private readonly nodeService: NodesService,
  ) {}

  async getFlows(token: Token): Promise<Flow[]> {
    const { data } = await firstValueFrom(
      this.httpService.get(
        `${process.env.NODE_RED_URL}/flows`,
        this.noderedHttp.getHeader(token),
      ),
    );
    return data;
  }

  async getFlowsAndSave(token: Token): Promise<Flux[]> {
    const flows = await this.getFlows(token);
    let data = await this.dataService.flux.find();
    if (data.length === 0) {
      data = await this.fluxService.saveFlux(
        flows.filter((flow) => flow.label !== undefined),
      );
    } else {
      data = await this.fluxService.updateFlux(
        flows.filter((flow) => flow.label !== undefined),
      );
    }
    return data;
  }

  async addConfigToFlux(flow: Flow, newProvider: NewProvider): Promise<void> {
    this.socketClientService.emit(
      EventSocket.ADDPROVIDER,
      `⌛ Initialization of the configuration for ${newProvider.provider}`,
    );
    const config = this.nodeMapper.getConfigNode(newProvider);
    if (!flow.configs) {
      flow.configs = [];
    }
    flow.configs = flow.configs.concat(config);
    this.socketClientService.emit(
      EventSocket.ADDPROVIDER,
      `✔️ Configuration initialized with success`,
    );
  }

  async saveInitNodeToFlux(
    token: Token,
    flow: Flow,
    newProvider: NewProvider,
  ): Promise<Flow> {
    const nodes = await this.nodeMapper.getInitNodes(newProvider, flow);
    if (nodes !== null) {
      if (!flow.nodes) {
        flow.nodes = [];
      }
      flow.nodes = flow.nodes.concat(nodes);
      return this.updateFlow(token, flow);
    }
  }

  async saveNodeToFlux(
    token: Token,
    flow: Flow,
    newProvider: NewProvider,
  ): Promise<Flow> {
    const nodes = await this.nodeMapper.getNodes(newProvider, flow);
    if (!flow.nodes) {
      flow.nodes = [];
    }
    flow.nodes = flow.nodes.concat(nodes);
    this.socketClientService.emit(
      EventSocket.ADDPROVIDER,
      `⌛ Publishing flows to server`,
    );
    const flux = await this.updateFlow(token, flow);
    this.socketClientService.emit(
      EventSocket.ADDPROVIDER,
      `✔️ Flows published`,
    );
    return flux;
  }

  async updateFlow(token: Token, flow: Flow): Promise<Flow> {
    const { data } = await firstValueFrom(
      this.httpService.put(
        `${process.env.NODE_RED_URL}/flow/${flow.id}`,
        flow,
        this.noderedHttp.getHeader(token),
      ),
    );
    return data;
  }

  async getFlowById(id: string, token: Token): Promise<Flow> {
    const { data } = await firstValueFrom(
      this.httpService.get(
        `${process.env.NODE_RED_URL}/flow/${id}`,
        this.noderedHttp.getHeader(token),
      ),
    );
    return data;
  }

  async getNodesByFlux(id: string, token: Token): Promise<GlobalNode[]> {
    const flow = await this.getFlowById(id, token);
    return flow.nodes;
  }

  async saveOrUpdateNodes(token: Token, models: GlobalNode[]) {
    const flux = (await this.fluxService.getFlux()).find(
      (flux) => flux.label === FlowEnum.Rest,
    );
    const flow = await this.getFlowById(flux.fluxId, token);

    this.nodeService.mapNodeToNew(flow.nodes, models);
    this.nodeService.adaptAxis(flow.nodes, models);
    flow.nodes = flow.nodes.concat(models);
    await this.updateFlow(token, flow);
  }
}
