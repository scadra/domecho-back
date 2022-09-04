export type CurrentTado = {
  name: string;
  email: string;
  username: string;
  id: string;
  homes: HomeTado[];
  locale: string;
  mobileDevices: MobileDevice[];
};

export type HomeTado = {
  id: string;
  name: string;
};
export type MobileDevice = {
  name: string;
  id: string;
  settings: SettingsTado;
  deviceMetadata: DeviceMetadata;
  location: Location;
};

export type SettingsTado = {
  geoTrackingEnabled: boolean;
  onDemandLogRetrievalEnabled: boolean;
  pushNotifications: PushNotification;
};

export type PushNotification = {
  lowBatteryReminder: boolean;
  awayModeReminder: boolean;
  homeModeReminder: boolean;
  openWindowReminder: boolean;
  energySavingsReportReminder: boolean;
  incidentDetection: boolean;
};

export type Location = {
  stale: boolean;
  atHome: boolean;
  relativeDistanceFromHomeFence: number;
  bearingFromHome: BearingFromHome;
};

export type BearingFromHome = {
  degrees: number;
  radians: number;
};

export type DeviceMetadata = {
  platform: string;
  osVersion: string;
  model: string;
  locale: string;
};
