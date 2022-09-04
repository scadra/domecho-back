import { Provider } from '@nestjs/common';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Document } from 'mongoose';

export type FluxDocument = Flux & Document;

@Schema()
export class Flux {
  @Prop()
  _id?: mongoose.Schema.Types.ObjectId;

  @Prop()
  fluxId: string;

  @Prop()
  label: string;

  @Prop()
  disabled: boolean;

  @Prop()
  info: string;
}

export const FluxSchema = SchemaFactory.createForClass(Flux);
