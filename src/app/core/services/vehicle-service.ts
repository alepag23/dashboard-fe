import { Injectable } from '@angular/core';
import { Observable, interval, map, of } from 'rxjs';
import { Alert, Vehicle, VehicleStatus } from '../../shared/models/vehicle-model';

const MOCK_VEHICLES: Vehicle[] = [
  { id: 'RT-001', code: 'RT-001', plate: 'MI101AA', status: 'available', batteryLevel: 86, zone: 'Duomo', latitude: 45.4642, longitude: 9.19, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-002', code: 'RT-002', plate: 'MI102AA', status: 'on_trip', batteryLevel: 72, zone: 'Brera', latitude: 45.4721, longitude: 9.1887, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-003', code: 'RT-003', plate: 'MI103AA', status: 'charging', batteryLevel: 41, zone: 'Porta Romana', latitude: 45.4518, longitude: 9.1975, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-004', code: 'RT-004', plate: 'MI104AA', status: 'on_trip', batteryLevel: 64, zone: 'Porta Nuova', latitude: 45.4826, longitude: 9.1905, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-005', code: 'RT-005', plate: 'MI105AA', status: 'maintenance', batteryLevel: 48, zone: 'Navigli', latitude: 45.4511, longitude: 9.1684, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-006', code: 'RT-006', plate: 'MI106AA', status: 'available', batteryLevel: 92, zone: 'Centrale', latitude: 45.4854, longitude: 9.2046, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-007', code: 'RT-007', plate: 'MI107AA', status: 'on_trip', batteryLevel: 17, zone: 'San Siro', latitude: 45.4782, longitude: 9.1451, updatedAt: '2026-12-30T12:00:00.000Z', alert: deriveBatteryAlert(17) },
  { id: 'RT-008', code: 'RT-008', plate: 'MI108AA', status: 'offline', batteryLevel: 33, zone: 'CityLife', latitude: 45.4789, longitude: 9.1562, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-009', code: 'RT-009', plate: 'MI109AA', status: 'available', batteryLevel: 78, zone: 'Isola', latitude: 45.4881, longitude: 9.1898, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-010', code: 'RT-010', plate: 'MI110AA', status: 'on_trip', batteryLevel: 49, zone: 'Porta Venezia', latitude: 45.4744, longitude: 9.2052, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-011', code: 'RT-011', plate: 'MI111AA', status: 'available', batteryLevel: 69, zone: 'Ticinese', latitude: 45.4553, longitude: 9.1802, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-012', code: 'RT-012', plate: 'MI112AA', status: 'charging', batteryLevel: 28, zone: 'Lambrate', latitude: 45.4845, longitude: 9.2367, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-013', code: 'RT-013', plate: 'MI113AA', status: 'on_trip', batteryLevel: 81, zone: 'Città Studi', latitude: 45.4777, longitude: 9.2259, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-014', code: 'RT-014', plate: 'MI114AA', status: 'available', batteryLevel: 8, zone: 'Porta Genova', latitude: 45.4532, longitude: 9.1691, updatedAt: '2026-12-30T12:00:00.000Z', alert: deriveBatteryAlert(8) },
  { id: 'RT-015', code: 'RT-015', plate: 'MI115AA', status: 'maintenance', batteryLevel: 65, zone: 'Fiera', latitude: 45.4794, longitude: 9.1365, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-016', code: 'RT-016', plate: 'MI116AA', status: 'on_trip', batteryLevel: 61, zone: 'Porta Ticinese', latitude: 45.4492, longitude: 9.1816, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-017', code: 'RT-017', plate: 'MI117AA', status: 'available', batteryLevel: 95, zone: 'Garibaldi', latitude: 45.4841, longitude: 9.1864, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-018', code: 'RT-018', plate: 'MI118AA', status: 'charging', batteryLevel: 24, zone: 'Bicocca', latitude: 45.5175, longitude: 9.2114, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-019', code: 'RT-019', plate: 'MI119AA', status: 'available', batteryLevel: 44, zone: 'Porta Vittoria', latitude: 45.4626, longitude: 9.2112, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
  { id: 'RT-020', code: 'RT-020', plate: 'MI120AA', status: 'available', batteryLevel: 88, zone: 'Sempione', latitude: 45.4742, longitude: 9.172, updatedAt: '2026-12-30T12:00:00.000Z', alert: null },
];

export function deriveBatteryAlert(batteryLevel: number, status: VehicleStatus = 'available'): Alert | null {
  if (status === 'charging' || batteryLevel >= 20) {
    return null;
  }

  return {
    severity: batteryLevel < 10 ? 'critical' : 'warning',
    message: batteryLevel < 10 ? 'Battery critically low' : 'Battery running low',
  };
}

@Injectable({ providedIn: 'root' })
export class VehicleService {
  getVehicles(): Observable<Vehicle[]> {
    return of(MOCK_VEHICLES.map((vehicle) => ({ ...vehicle, alert: vehicle.alert && { ...vehicle.alert } })));
  }

  getVehicle(id: string): Observable<Vehicle | undefined> {
    return this.getVehicles().pipe(
      map((vehicles) => vehicles.find((vehicle) => vehicle.id === id || vehicle.code === id)),
    );
  }

  positionUpdates(getVehicles: () => readonly Vehicle[]): Observable<Vehicle[]> {
    return interval(3000).pipe(
      map((tick) => this.moveOnTripVehicles(getVehicles(), tick + 1)),
    );
  }

  /** Moves only in-trip vehicles by a small, deterministic amount on each timer tick. */
  private moveOnTripVehicles(vehicles: readonly Vehicle[], tick: number): Vehicle[] {
    return vehicles.map((vehicle, index) => {
      if (vehicle.status !== 'on_trip') {
        return vehicle;
      }

      const direction = index % 2 === 0 ? 1 : -1;
      const offset = tick * 0.00012;
      return {
        ...vehicle,
        latitude: vehicle.latitude + offset * direction,
        longitude: vehicle.longitude + offset,
        updatedAt: new Date().toISOString(),
      };
    });
  }
}
