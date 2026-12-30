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

  it('returns twenty vehicles with independent records and coordinates around Milan', async () => {
    const vehicles = await firstValueFrom(service.getVehicles());

    expect(vehicles).toHaveLength(20);
    expect(new Set(vehicles.map(({ id }) => id)).size).toBe(20);
    expect(vehicles.every(({ latitude, longitude }) =>
      latitude >= 45.4 && latitude <= 45.55 && longitude >= 9.1 && longitude <= 9.3,
    )).toBe(true);

    vehicles[0].code = 'changed';
    expect((await firstValueFrom(service.getVehicles()))[0].code).toBe('RT-001');
  });

  it('returns expected status totals and only the vehicles with low-battery alerts', async () => {
    const vehicles = await firstValueFrom(service.getVehicles());

    expect(vehicles.filter(({ status }) => status === 'available')).toHaveLength(8);
    expect(vehicles.filter(({ status }) => status === 'on_trip')).toHaveLength(6);
    expect(vehicles.filter(({ status }) => status === 'charging')).toHaveLength(3);
    expect(vehicles.filter(({ status }) => status === 'maintenance')).toHaveLength(2);
    expect(vehicles.filter(({ status }) => status === 'offline')).toHaveLength(1);
    expect(vehicles.filter(({ alert }) => alert).map(({ code }) => code).sort()).toEqual(['RT-007', 'RT-014']);
  });

  it('applies battery alert thresholds and ignores charging vehicles', () => {
    expect(deriveBatteryAlert(9)?.severity).toBe('critical');
    expect(deriveBatteryAlert(10)?.severity).toBe('warning');
    expect(deriveBatteryAlert(19)?.severity).toBe('warning');
    expect(deriveBatteryAlert(20)).toBeNull();
    expect(deriveBatteryAlert(9, 'charging')).toBeNull();
  });

  it('gets vehicles by ID or code and returns undefined for unknown IDs', async () => {
    expect((await firstValueFrom(service.getVehicle('RT-014')))?.code).toBe('RT-014');
    expect(await firstValueFrom(service.getVehicle('unknown'))).toBeUndefined();
  });

  it('emits position changes every three seconds only for vehicles on a trip', async () => {
    vi.useFakeTimers();
    const initialVehicles = await firstValueFrom(service.getVehicles());
    let updatedVehicles: Vehicle[] | undefined;
    const subscription = service.positionUpdates(() => initialVehicles).subscribe((vehicles) => {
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
  });
});
