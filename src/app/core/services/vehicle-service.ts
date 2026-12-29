import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { Vehicle, VehicleAlert } from '../../shared/models/vehicle-model';

const MOCK_VEHICLE_DATA: Omit<Vehicle, 'alert'>[] = [
  { id: 'RT-001', code: 'RT-001', plate: 'N-1001', status: 'available', batteryLevel: 82, zone: 'North Hub', updatedAt: '2026-12-29T22:30:00Z' },
  { id: 'RT-002', code: 'RT-002', plate: 'N-1002', status: 'available', batteryLevel: 76, zone: 'North Hub', updatedAt: '2026-12-29T22:28:00Z' },
  { id: 'RT-003', code: 'RT-003', plate: 'C-1003', status: 'available', batteryLevel: 64, zone: 'Central', updatedAt: '2026-12-29T22:26:00Z' },
  { id: 'RT-004', code: 'RT-004', plate: 'C-1004', status: 'available', batteryLevel: 91, zone: 'Central', updatedAt: '2026-12-29T22:24:00Z' },
  { id: 'RT-005', code: 'RT-005', plate: 'S-1005', status: 'available', batteryLevel: 58, zone: 'South Depot', updatedAt: '2026-12-29T22:22:00Z' },
  { id: 'RT-006', code: 'RT-006', plate: 'W-1006', status: 'on_trip', batteryLevel: 71, zone: 'West Route', updatedAt: '2026-12-29T22:20:00Z' },
  { id: 'RT-007', code: 'RT-007', plate: 'E-1007', status: 'on_trip', batteryLevel: 17, zone: 'East Route', updatedAt: '2026-12-29T22:18:00Z' },
  { id: 'RT-008', code: 'RT-008', plate: 'C-1008', status: 'on_trip', batteryLevel: 43, zone: 'Central', updatedAt: '2026-12-29T22:16:00Z' },
  { id: 'RT-009', code: 'RT-009', plate: 'N-1009', status: 'on_trip', batteryLevel: 66, zone: 'North Route', updatedAt: '2026-12-29T22:14:00Z' },
  { id: 'RT-010', code: 'RT-010', plate: 'S-1010', status: 'on_trip', batteryLevel: 52, zone: 'South Route', updatedAt: '2026-12-29T22:12:00Z' },
  { id: 'RT-011', code: 'RT-011', plate: 'C-1011', status: 'charging', batteryLevel: 24, zone: 'Central Charging', updatedAt: '2026-12-29T22:10:00Z' },
  { id: 'RT-012', code: 'RT-012', plate: 'N-1012', status: 'charging', batteryLevel: 38, zone: 'North Charging', updatedAt: '2026-12-29T22:08:00Z' },
  { id: 'RT-013', code: 'RT-013', plate: 'S-1013', status: 'maintenance', batteryLevel: 55, zone: 'South Workshop', updatedAt: '2026-12-29T22:06:00Z' },
  { id: 'RT-014', code: 'RT-014', plate: 'W-1014', status: 'available', batteryLevel: 8, zone: 'West Hub', updatedAt: '2026-12-29T22:04:00Z' },
  { id: 'RT-015', code: 'RT-015', plate: 'E-1015', status: 'charging', batteryLevel: 9, zone: 'East Charging', updatedAt: '2026-12-29T22:02:00Z' },
  { id: 'RT-016', code: 'RT-016', plate: 'C-1016', status: 'maintenance', batteryLevel: 47, zone: 'Central Workshop', updatedAt: '2026-12-29T22:00:00Z' },
  { id: 'RT-017', code: 'RT-017', plate: 'W-1017', status: 'available', batteryLevel: 88, zone: 'West Hub', updatedAt: '2026-12-29T21:58:00Z' },
  { id: 'RT-018', code: 'RT-018', plate: 'E-1018', status: 'on_trip', batteryLevel: 61, zone: 'East Route', updatedAt: '2026-12-29T21:56:00Z' },
  { id: 'RT-019', code: 'RT-019', plate: 'N-1019', status: 'offline', batteryLevel: 35, zone: 'North Depot', updatedAt: '2026-12-29T21:54:00Z' },
  { id: 'RT-020', code: 'RT-020', plate: 'S-1020', status: 'available', batteryLevel: 73, zone: 'South Depot', updatedAt: '2026-12-29T21:52:00Z' },
];

const MOCK_VEHICLES: Vehicle[] = MOCK_VEHICLE_DATA.map(vehicle => ({
  ...vehicle,
  alert: deriveBatteryAlert({ ...vehicle, alert: null }),
}));

export function deriveBatteryAlert(vehicle: Vehicle): VehicleAlert | null {
  if (vehicle.status === 'charging') {
    return null;
  }
  if (vehicle.batteryLevel < 10) {
    return { severity: 'critical', message: 'Battery critically low' };
  }
  if (vehicle.batteryLevel < 20) {
    return { severity: 'warning', message: 'Battery running low' };
  }
  return null;
}

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly delayMs = 300;

  getVehicles(): Observable<Vehicle[]> {
    return of(MOCK_VEHICLES.map(vehicle => ({ ...vehicle }))).pipe(delay(this.delayMs));
  }

  getVehicle(id: string): Observable<Vehicle | undefined> {
    const vehicle = MOCK_VEHICLES.find(item => item.id === id);
    return of(vehicle ? { ...vehicle } : undefined).pipe(delay(this.delayMs));
  }

  deriveAlert(vehicle: Vehicle): VehicleAlert | null {
    return deriveBatteryAlert(vehicle);
  }
}
