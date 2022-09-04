import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { FluxService } from './flux/flux.service';
import { FlowEnum } from './node-red/enums/flow.enum';
import { NoderedFlowService } from './node-red/node-red-flow.service';
import { NoderedHttpService } from './node-red/node-red-http.service';
import { IDataServices } from './shared/service/data-service/data.service';

@Injectable()
export class AppService {
  constructor(
    private readonly noderedHttpService: NoderedHttpService,
    private readonly noderedFlowService: NoderedFlowService,
    private readonly fluxService: FluxService,
    private readonly httpService: HttpService,
    private readonly dataService: IDataServices,
  ) {}

  async setup(): Promise<void> {
    const token = await this.noderedHttpService.getToken();
    const flow = (await this.fluxService.getFlux()).find(
      (flux) => flux.label === FlowEnum.Rest,
    );
    const restFlow = await this.noderedFlowService.getFlowById(
      flow.fluxId,
      token,
    );
    const result = await firstValueFrom(
      this.httpService.get(process.env.SETUP_FLOW),
    );
    restFlow.nodes = result.data.flows;
    await this.noderedFlowService.updateFlow(token, restFlow);
  }

  async setupExist() {
    const flux = await this.dataService.flux.findOne({ label: FlowEnum.Rest });
    return flux;
  }
}
