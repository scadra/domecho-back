import { Device } from 'src/devices/schemas/device.schema';
import { Link } from 'src/devices/schemas/link.schema';
import { Flux } from 'src/flux/schemas/flux.schema';
import { Provider } from 'src/providers/schemas/provider.schema';
import { Url } from 'src/providers/schemas/url.schema';
import { Room } from 'src/rooms/schemas/room.schema';
import { User } from 'src/users/schemas/user.schema';
import { IGenericRepository } from '../../repository/generic.repository';

export abstract class IDataServices {
  abstract users: IGenericRepository<User, unknown>;
  abstract rooms: IGenericRepository<Room, unknown>;
  abstract devices: IGenericRepository<Device, unknown>;
  abstract flux: IGenericRepository<Flux, unknown>;
  abstract providers: IGenericRepository<Provider, unknown>;
  abstract urls: IGenericRepository<Url, unknown>;
  abstract links: IGenericRepository<Link, unknown>;
}
