import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Document } from 'mongoose';
import { Url } from './url.schema';

export type ProviderDocument = Provider & Document;

@Schema()
export class Provider {
  @Prop({ required: true, dropDups: true })
  name: string;

  @Prop({ required: true, dropDups: true })
  config: string;

  @Prop({
    type: [mongoose.Schema.Types.ObjectId],
    autopopulate: true,
    ref: 'Url',
  })
  urls: Url[];
}

export const ProviderSchema = SchemaFactory.createForClass(Provider);
