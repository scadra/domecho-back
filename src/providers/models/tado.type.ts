export type TadoDevices = {
  deviceType: string;
  serialNo: string;
  shortSerialNo: string;
  currentFwVersion: string;
  mountingStateWithError: string;
  batteryState: string;
  childLockEnabled: boolean;
};

export type TadoDevice = {
  celsius: number;
  fahrenheit: number;
};

export type TadoRooms = {
  id: number;
  name: string;
  type: string;
  dateCreated: string;
  deviceTypes: string[];
  devices: TadoDevices[];
  reportAvailable: boolean;
  showScheduleSetup: boolean;
  supportsDazzle: boolean;
  dazzleEnabled: boolean;
  openWindowDetection: {
    supported: true;
    enabled: true;
    timeoutInSeconds: 900;
  };
};

export type TadoRoom = {
  tadoMode: string;
  geolocationOverride: boolean;
  setting: {
    type: string;
    power: string;
    temperature: TadoDevice;
  };
  overlayType: string;
  overlay: {
    type: string;
    setting: {
      type: string;
      power: string;
      temperature: TadoDevice;
    };
    termination: {
      type: string;
      typeSkillBasedApp: string;
      projectedExpiry: unknown;
    };
  };
  openWindow: unknown;
  nextScheduleChange: {
    start: string;
    setting: {
      type: string;
      power: string;
      temperature: TadoDevice;
    };
  };
  nextTimeBlock: {
    start: string;
  };
  link: {
    state: string;
  };
  activityDataPoints: {
    heatingPower: {
      type: string;
      percentage: number;
      timestamp: string;
    };
  };
  sensorDataPoints: {
    insideTemperature: {
      celsius: number;
      fahrenheit: number;
      timestamp: string;
      type: string;
      precision: {
        celsius: number;
        fahrenheit: number;
      };
    };
    humidity: {
      type: string;
      percentage: number;
      timestamp: string;
    };
  };
};
