import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Document } from 'mongoose';
import { Provider } from 'src/providers/schemas/provider.schema';
import { Room } from 'src/rooms/schemas/room.schema';
import { Link } from './link.schema';

export type DeviceDocument = Device & Document;

@Schema()
export class Device {
  @Prop({ required: true, dropDups: true })
  deviceId: string;

  @Prop({ required: true, dropDups: true })
  name: string;

  @Prop()
  friendly_name: string;

  @Prop()
  battery: number;

  @Prop()
  brightness: number;

  @Prop()
  occupancy: boolean;

  @Prop()
  state: string;

  @Prop()
  state_left: string;

  @Prop()
  state_middle: string;

  @Prop()
  state_right: string;

  @Prop()
  contact: boolean;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Room' })
  room?: Room;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    autopopulate: true,
    ref: 'Provider',
  })
  provider?: Provider;

  @Prop({
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Link',
    autopopulate: true,
  })
  links?: Link[];

  @Prop()
  celsius: number;

  @Prop()
  fahrenheit: number;

  @Prop()
  humidity: number;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
