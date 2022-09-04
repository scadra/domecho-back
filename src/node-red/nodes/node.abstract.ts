import { GlobalNode } from '../models/nodes.type';

export abstract class AbstractNode {
  node = {
    wires: [],
  } as GlobalNode;

  abstract initFlow(): void;
  abstract buildFlow(): void;
  abstract saveFlow(): void;

  setWires(wires: Array<Array<string>>): void {
    this.node.wires = wires;
  }

  setPositions(x: number, y: number): void {
    this.node.x = x;
    this.node.y = y;
  }

  setType(type: string) {
    this.node.type = type;
  }

  setName(name: string) {
    this.node.name = name;
  }

  setConfig(configName: string) {
    this.node.configName = configName;
  }

  setFluxId(z: string) {
    this.node.z = z;
  }

  setId(id: string) {
    this.node.id = id;
  }
}
