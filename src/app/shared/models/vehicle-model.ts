export type VehicleStatus = 'available' | 'on_trip' | 'charging' | 'maintenance' | 'offline';

export interface Vehicle {
  id: string;
  code: string;
  plate: string;
  status: VehicleStatus;
  batteryLevel: number;
  zone: string;
  latitude: number;
  longitude: number;
  updatedAt: string;
  alert: Alert | null;
}

export interface Alert {
  severity: 'warning' | 'critical';
  message: string;
}

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  available: 'Available',
  on_trip: 'On trip',
  charging: 'Charging',
  maintenance: 'Maintenance',
  offline: 'Offline',
};
