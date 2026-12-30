import { TestBed } from '@angular/core/testing';
import { VehicleStore } from './vehicle-store';

describe('VehicleStore', () => {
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
