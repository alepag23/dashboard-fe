import { TestBed } from '@angular/core/testing';
import { VehicleStore } from './vehicle-store';

describe('VehicleStore', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('loads the fleet and starts and stops its position subscription', async () => {
    TestBed.configureTestingModule({ providers: [VehicleStore] });
    const store = TestBed.inject(VehicleStore);
    const initialVehicles = store.vehicles();

    expect(initialVehicles).toHaveLength(20);

    vi.useFakeTimers();
    store.startPositionUpdates();
    await vi.advanceTimersByTimeAsync(3000);
    const movedVehicles = store.vehicles();
    expect(movedVehicles.some((vehicle, index) =>
      vehicle.latitude !== initialVehicles[index].latitude,
    )).toBe(true);

    store.stopPositionUpdates();
    const positionAfterStop = store.vehicles().map(({ latitude }) => latitude);
    await vi.advanceTimersByTimeAsync(6000);
    expect(store.vehicles().map(({ latitude }) => latitude)).toEqual(positionAfterStop);
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('loads vehicles and exposes critical alerts first', async () => {
    const store = TestBed.inject(VehicleStore);

    store.loadVehicles();
    await new Promise(resolve => setTimeout(resolve, 350));

    expect(store.status()).toBe('loaded');
    expect(store.vehicles()).toHaveLength(20);
    expect(store.vehiclesNeedingAction().map(vehicle => vehicle.code)).toEqual(['RT-014', 'RT-007']);
  });
});
