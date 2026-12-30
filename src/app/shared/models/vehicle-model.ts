export type VehicleStatus = 'available' | 'on_trip' | 'charging' | 'maintenance' | 'offline';

export type VehicleAlertSeverity = 'critical' | 'warning';

export interface VehicleAlert {
  severity: VehicleAlertSeverity;
  message: string;
}

export interface Vehicle {
  id: string;
  code: string;
  plate: string;
  status: VehicleStatus;
  batteryLevel: number;
  zone: string;
  updatedAt: string;
  alert: VehicleAlert | null;
}
