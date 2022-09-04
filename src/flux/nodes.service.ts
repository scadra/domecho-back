import { Injectable } from '@nestjs/common';
import { MQTTType, SocketType } from 'src/node-red/enums/flow.enum';
import { HttpType } from 'src/node-red/enums/http.enum';
import { GlobalNode } from 'src/node-red/models/nodes.type';

@Injectable()
export class NodesService {
  adaptAxis(nodes: GlobalNode[], newNodes: GlobalNode[]) {
    let y = nodes.length > 0 ? this.getMaxPosition(nodes, 'y') + 60 : 30;
    const nodesAdded = JSON.parse(JSON.stringify(nodes));
    newNodes.forEach((node: GlobalNode) => {
      const x = this.adaptX(nodesAdded, y, node);
      const existingNode = nodes.find((n) => n.name === node.name);
      node.y = existingNode && existingNode.y > 0 ? existingNode.y : y;
      node.x = existingNode && existingNode.y > 0 ? existingNode.x : x;
      if (!existingNode) {
        nodesAdded.push(node);

        if (node.type === HttpType.Response || node.type === SocketType.Emit) {
          if (y + 60 >= 4940) {
            y = 30;
          } else {
            y += 60;
          }
        }
      }
    });
  }

  adaptProperty(node: GlobalNode, property: string, id: string) {
    if (node.hasOwnProperty(property)) node[property] = id;
  }

  mapNodeToNew(nodes: GlobalNode[], newNodes: GlobalNode[]) {
    newNodes.forEach((newNode: GlobalNode) => {
      const index = nodes.findIndex((node) => node.id === newNode.id);
      if (index > -1) {
        newNode.x = nodes[index].x;
        newNode.y = nodes[index].y;
        nodes[index] = newNode;
      }
    });
    newNodes = newNodes.filter(
      (newNode) => !nodes.some((node) => node.id === newNode.id),
    );
  }

  adaptNodeByKey(node: GlobalNode, property: string, value: string) {
    for (const key in node) {
      if (typeof node[key] === 'string') {
        node[key] = node[key].replace(property, value);
      } else if (Array.isArray(node[key]) && node[key].length > 0) {
        const newWires = [];
        node[key].forEach((wires) => {
          wires.forEach((wire) => {
            newWires.push(wire.replace(property, value));
          });
        });
        node[key] = [newWires];
      }
    }
  }

  getMaxPosition(array: GlobalNode[], position: string): number {
    const positions = array.map((node) => {
      return node[position];
    });
    return Math.max(...positions);
  }

  adaptX(nodes: GlobalNode[], y: number, node: GlobalNode): number {
    if (y >= 4880) {
      const x = this.getMaxPosition(nodes, 'x');
      return x + 300;
    } else {
      const lastNodes = nodes.filter(
        (node) => node.type === HttpType.In || node.type === MQTTType.In,
      );
      const lastNode = lastNodes[lastNodes.length - 1];
      if (lastNode.x === node.x) {
        return node.x;
      } else {
        if (node.type === HttpType.In || node.type === MQTTType.In) {
          return lastNode.x;
        } else {
          return lastNode.x + node.x;
        }
      }
    }
  }
}
