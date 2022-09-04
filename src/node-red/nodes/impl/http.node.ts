import { Injectable } from '@nestjs/common';
import { HttpType } from 'src/node-red/enums/http.enum';
import {
  GlobalNode,
  HttpInNode,
  HttpResponseNode,
} from 'src/node-red/models/nodes.type';
import { AbstractNode } from '../Node.abstract';

@Injectable()
export class HttpNodeService extends AbstractNode {
  node: HttpInNode | HttpResponseNode;

  buildFlow(): GlobalNode[] {
    throw new Error('Method not implemented.');
  }

  saveFlow(): void {
    throw new Error('Method not implemented.');
  }

  initFlow(): void {
    throw new Error('Method not implemented.');
  }

  buildIn(name: string, url: string, method: string): void {
    this.node = this.node as HttpInNode;
    this.setType(HttpType.In);
    this.setName(name);
    this.node.method = method;
    this.node.url = url;
  }

  buildResponse(name: string): void {
    this.setType(HttpType.Response);
    this.setName(name);
  }
}
