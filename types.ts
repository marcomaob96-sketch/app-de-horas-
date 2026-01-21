
export enum LogAction {
  CLOCK_IN = 'ENTRADA',
  CLOCK_OUT = 'SALIDA',
  BREAK_START = 'INICIO_PAUSA',
  BREAK_END = 'FIN_PAUSA',
}

export interface TimeEntry {
  id: string;
  userId: string;
  userName: string;
  timestamp: Date;
  action: LogAction;
  location?: {
    lat: number;
    lng: number;
  };
  deviceInfo: string;
  isModified: boolean;
  modifiedBy?: string;
  modificationReason?: string;
}

export interface User {
  id: string;
  name: string;
  dni: string;
  ssn: string; // Número Seguridad Social
  role: 'admin' | 'worker';
  position: string;
}

export interface ClinicInfo {
  name: string;
  cif: string;
  address: string;
}
