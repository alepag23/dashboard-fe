import { VehicleService } from './vehicle-service';
import { Vehicle } from '../../shared/models/vehicle-model';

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
  });
});
