import { SensorDto } from './sensor.model';
import { StateDto } from './state.model';
import { Mixin } from 'ts-mixer';
import { Room } from 'src/rooms/schemas/room.schema';
import { DetectorDto } from './detector.model';
import { TemperatureDto } from './temperature.model';
import { Provider } from 'src/providers/schemas/provider.schema';
import { Link } from '../schemas/link.schema';

export class DeviceDto extends Mixin(
  StateDto,
  SensorDto,
  DetectorDto,
  TemperatureDto,
) {
  friendly_name: string;
  name: string;
  battery: number;
  room?: Room;
  deviceId: string;
  id?: number | string;
  provider?: Provider;
  linksDto?: Link[];
}

export class StateDevice extends Mixin(
  StateDto,
  SensorDto,
  DetectorDto,
  TemperatureDto,
) {
  id?: string;
}
