import { ConfigFlux } from 'src/flux/models/config-flux.type';
import { ProviderRoutes } from '../models/config.interface';
import { Flow } from '../models/flow.interface';
import { GlobalNode } from '../models/nodes.type';

export interface Node {
  getConfig(): ConfigFlux;
  getNode(): GlobalNode;
  getFlow(flow: Flow, property: string): Promise<GlobalNode[]>;
  getRoutes(): Promise<ProviderRoutes>;
}
