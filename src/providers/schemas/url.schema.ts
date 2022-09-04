import { Provider } from '@nestjs/common';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export type UrlDocument = Url & Document;

@Schema()
export class Url {
  @Prop({ required: true, dropDups: true })
  type: string;

  @Prop({ required: true, dropDups: true })
  url: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Provider' })
  provider?: Provider;
}

export const UrlSchema = SchemaFactory.createForClass(Url);
