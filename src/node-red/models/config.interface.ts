export type Config = {
  id: string;
  type: string;
  name: string;
};

export type ProviderRoutes = {
  current: '/tado/current';
  devices: '/tado/devices';
  'device-by-id': '/tado/device';
  rooms: '/tado/zones';
  'room-by-id': '/tado/zone';
};
