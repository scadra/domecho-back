import { Body, Controller, Post } from '@nestjs/common';
import { NewProviderPayload } from 'src/devices/models/new-provider.interface';
import { FluxService } from 'src/flux/flux.service';
import { FlowEnum } from 'src/node-red/enums/flow.enum';
import { NoderedFlowService } from 'src/node-red/node-red-flow.service';
import { NoderedHttpService } from 'src/node-red/node-red-http.service';
import { ProviderSummary } from './models/prodiver.type';
import { ProvidersService } from './providers.service';

@Controller('providers')
export class ProvidersController {
  constructor(
    private readonly noderedHttpService: NoderedHttpService,
    private readonly noderedFlowService: NoderedFlowService,
    private readonly fluxService: FluxService,
    private readonly providerService: ProvidersService,
  ) {}

  @Post('/add-provider')
  async addProvider(
    @Body() body: NewProviderPayload,
  ): Promise<ProviderSummary> {
    const token = await this.noderedHttpService.getToken();
    const flow = (await this.fluxService.getFlux()).find(
      (flux) => flux.label === FlowEnum.Rest,
    );
    const restFlow = await this.noderedFlowService.getFlowById(
      flow.fluxId,
      token,
    );
    await this.noderedFlowService.addConfigToFlux(restFlow, body.data);
    await this.noderedFlowService.saveInitNodeToFlux(
      token,
      restFlow,
      body.data,
    );
    await this.noderedFlowService.saveNodeToFlux(token, restFlow, body.data);
    return this.providerService.loadDataForProvider(body.data.provider);
  }
}
