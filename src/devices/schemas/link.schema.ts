import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Document } from 'mongoose';
import { Device } from './device.schema';

export type LinkDocument = Link & Document;

@Schema()
export class Link {
  @Prop({ required: true, dropDups: true })
  type: string;

  @Prop({ required: true, dropDups: true })
  linkId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    autopopulate: true,
    ref: 'Device',
  })
  source: Device;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    autopopulate: true,
    ref: 'Device',
  })
  target: Device;
}

export const LinkSchema = SchemaFactory.createForClass(Link);
