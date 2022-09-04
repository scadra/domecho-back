import { DeviceVM } from './device-vm.model';
import { DeviceDto } from './device.model';

export type LinkVM = {
  linkId?: string;
  target: DeviceVM;
  source: DeviceVM;
  type: string;
};

export type LinkDto = {
  linkId?: string;
  target: DeviceDto;
  source: DeviceDto;
  type: string;
};

export enum DeviceLinkEnum {
  DEPENDS = 'Depends',
  MASTER = 'Master',
  LINK = 'Link',
  DELETED = 'Deleted',
}
