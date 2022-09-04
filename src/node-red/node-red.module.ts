import { HttpModule } from '@nestjs/axios';
import { Global, Module } from '@nestjs/common';
import { FluxModule } from 'src/flux/flux.module';
import { ProvidersModule } from 'src/providers/providers.module';
import { NoderedFlowService } from './node-red-flow.service';
import { NoderedHttpService } from './node-red-http.service';
import { HttpNodeService } from './nodes/impl/http.node';
import { TadoNodeService } from './nodes/impl/tado.node';
import { NodeMapper } from './nodes/node-mapper.service';

@Global()
@Module({
  imports: [HttpModule, FluxModule, ProvidersModule],
  providers: [
    HttpNodeService,
    NodeMapper,
    TadoNodeService,
    NoderedHttpService,
    NoderedFlowService,
  ],
  exports: [NoderedFlowService, NoderedHttpService],
})
export class NodeRedModule {}
