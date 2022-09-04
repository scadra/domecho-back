export type NewProvider = {
  name: string;
  config: string;
  urls: Url[];
};

export type Url = {
  type: string;
  url: string;
};

export type ProviderSummary = {
  name: string;
  devices: number;
  rooms: number;
};
