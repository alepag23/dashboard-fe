import { VehicleService } from './vehicle-service';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Vehicle } from '../../shared/models/vehicle-model';
import { deriveBatteryAlert, VehicleService } from './vehicle-service';

describe('VehicleService', () => {
  let service: VehicleService;

  beforeEach(() => {
    service = new VehicleService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('provides twenty independent vehicle records around Milan', () => {
    const vehicles = service.getVehicles();

    expect(vehicles).toHaveLength(20);
    expect(new Set(vehicles.map(({ id }) => id)).size).toBe(20);
    expect(vehicles.every(({ latitude, longitude }) =>
      latitude >= 45.4 && latitude <= 45.55 && longitude >= 9.1 && longitude <= 9.3,
    )).toBe(true);

    vehicles[0].alerts.push({
      id: 'test-alert',
      severity: 'warning',
      message: 'Test',
      createdAt: '2026-12-30T12:00:00.000Z',
    });
    expect(service.getVehicles()[0].alerts).toHaveLength(0);
  });

  it('emits position changes every three seconds only for vehicles on a trip', async () => {
    vi.useFakeTimers();
    const initialVehicles = service.getVehicles();
    let updatedVehicles: Vehicle[] | undefined;
    const subscription = service.positionUpdates(initialVehicles).subscribe((vehicles) => {
      updatedVehicles = vehicles;
    });

    await vi.advanceTimersByTimeAsync(3000);

    expect(updatedVehicles).toBeDefined();
    for (const initial of initialVehicles) {
      const updated = updatedVehicles?.find(({ id }) => id === initial.id);
      expect(updated).toBeDefined();
      if (initial.status === 'on_trip') {
        expect(updated?.latitude).not.toBe(initial.latitude);
        expect(updated?.longitude).not.toBe(initial.longitude);
      } else {
        expect(updated?.latitude).toBe(initial.latitude);
        expect(updated?.longitude).toBe(initial.longitude);
      }
    }

    subscription.unsubscribe();
    TestBed.configureTestingModule({});
    service = TestBed.inject(VehicleService);
  });

  it('returns exactly 20 vehicles with the expected status totals', async () => {
    const vehicles = await firstValueFrom(service.getVehicles());

    expect(vehicles).toHaveLength(20);
    expect(vehicles.filter(vehicle => vehicle.status === 'available')).toHaveLength(8);
    expect(vehicles.filter(vehicle => vehicle.status === 'on_trip')).toHaveLength(6);
    expect(vehicles.filter(vehicle => vehicle.status === 'charging')).toHaveLength(3);
    expect(vehicles.filter(vehicle => vehicle.status === 'maintenance')).toHaveLength(2);
    expect(vehicles.filter(vehicle => vehicle.status === 'offline')).toHaveLength(1);
  });

  it('applies battery alert thresholds and ignores charging vehicles', () => {
    const available = (batteryLevel: number, status: Vehicle['status'] = 'available') =>
      ({ status, batteryLevel } as Vehicle);

    expect(deriveBatteryAlert(available(9))?.severity).toBe('critical');
    expect(deriveBatteryAlert(available(10))?.severity).toBe('warning');
    expect(deriveBatteryAlert(available(19))?.severity).toBe('warning');
    expect(deriveBatteryAlert(available(20))).toBeNull();
    expect(deriveBatteryAlert(available(9, 'charging'))).toBeNull();
  });

  it('returns only RT-014 and RT-007 as vehicles needing action', async () => {
    const vehicles = await firstValueFrom(service.getVehicles());
    const needingAction = vehicles.filter(vehicle => vehicle.alert !== null);

    expect(needingAction.map(vehicle => vehicle.code).sort()).toEqual(['RT-007', 'RT-014']);
  });

  it('orders vehicles with critical alerts first', async () => {
    const vehicles = await firstValueFrom(service.getVehicles());
    const ordered = vehicles
      .filter(vehicle => vehicle.alert !== null)
      .sort((a, b) => {
        if (a.alert?.severity === 'critical' && b.alert?.severity !== 'critical') return -1;
        if (a.alert?.severity !== 'critical' && b.alert?.severity === 'critical') return 1;
        return 0;
      });

    expect(ordered.map(vehicle => vehicle.code)).toEqual(['RT-014', 'RT-007']);
  });

  it('gets a vehicle by id', async () => {
    expect((await firstValueFrom(service.getVehicle('RT-014')))?.code).toBe('RT-014');
    expect(await firstValueFrom(service.getVehicle('unknown'))).toBeUndefined();
  });
});
