import { TestBed } from '@angular/core/testing';
import { VehicleStore } from './vehicle-store';

describe('VehicleStore', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('loads the fleet and exposes critical alerts before warnings', () => {
    TestBed.configureTestingModule({ providers: [VehicleStore] });
    const store = TestBed.inject(VehicleStore);

    expect(store.status()).toBe('loaded');
    expect(store.vehicles()).toHaveLength(20);
    expect(store.vehiclesNeedingAction().map(({ code }) => code)).toEqual(['RT-014', 'RT-007']);
  });

  it('loads a selected vehicle and represents unknown IDs as not found', () => {
    TestBed.configureTestingModule({ providers: [VehicleStore] });
    const store = TestBed.inject(VehicleStore);

    store.loadVehicle('RT-014');
    expect(store.selectedVehicle()?.code).toBe('RT-014');

    store.loadVehicle('unknown');
    expect(store.selectedVehicle()).toBeUndefined();
    expect(store.status()).toBe('loaded');
  });

  it('starts and stops simulated position updates', async () => {
    TestBed.configureTestingModule({ providers: [VehicleStore] });
    const store = TestBed.inject(VehicleStore);
    const initialVehicles = store.vehicles();

    vi.useFakeTimers();
    store.startPositionUpdates();
    await vi.advanceTimersByTimeAsync(3000);
    expect(store.vehicles().some((vehicle, index) =>
      vehicle.latitude !== initialVehicles[index].latitude,
    )).toBe(true);

    store.stopPositionUpdates();
    const positionsAfterStop = store.vehicles().map(({ latitude }) => latitude);
    await vi.advanceTimersByTimeAsync(6000);
    expect(store.vehicles().map(({ latitude }) => latitude)).toEqual(positionsAfterStop);
  });

  it('applies each timer update to the latest store positions after a reload', async () => {
    TestBed.configureTestingModule({ providers: [VehicleStore] });
    const store = TestBed.inject(VehicleStore);
    const originalOnTrip = store.vehicles().find(({ id }) => id === 'RT-002');

    vi.useFakeTimers();
    store.startPositionUpdates();
    await vi.advanceTimersByTimeAsync(3000);
    const firstUpdatedPosition = store.vehicles().find(({ id }) => id === 'RT-002');
    expect(firstUpdatedPosition?.latitude).not.toBe(originalOnTrip?.latitude);

    store.loadVehicles();
    const reloadedVehicle = store.vehicles().find(({ id }) => id === 'RT-002');
    expect(reloadedVehicle?.latitude).toBe(originalOnTrip?.latitude);
    await vi.advanceTimersByTimeAsync(3000);

    const vehicleAfterNextTick = store.vehicles().find(({ id }) => id === 'RT-002');
    expect(vehicleAfterNextTick?.latitude).toBeCloseTo(originalOnTrip!.latitude - 0.00024);
  });
});
