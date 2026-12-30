export type VehicleStatus = 'available' | 'on_trip' | 'charging' | 'maintenance' | 'offline';

export interface Vehicle {
  id: string;
  code: string;
  plate: string;
  status: VehicleStatus;
  battery: number;
  zone: string;
  latitude: number;
  longitude: number;
  updatedAt: string;
  alerts: Alert[];
}

export interface Alert {
  id: string;
  severity: 'warning' | 'critical';
  message: string;
  createdAt: string;
}

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  available: 'Available',
  on_trip: 'On trip',
  charging: 'Charging',
  maintenance: 'Maintenance',
  offline: 'Offline',
};
