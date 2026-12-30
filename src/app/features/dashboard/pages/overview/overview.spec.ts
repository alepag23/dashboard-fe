import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { vi } from 'vitest';

import { Overview } from './overview';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { Vehicle } from '../../../../shared/models/vehicle-model';

describe('Overview', () => {
  let fixture: ComponentFixture<Overview>;
  let element: HTMLElement;
  let vehiclesSignal: ReturnType<typeof signal<Vehicle[]>>;
  let statusSignal: ReturnType<typeof signal<'idle' | 'loading' | 'loaded' | 'error'>>;
  let errorSignal: ReturnType<typeof signal<string | null>>;

  const vehicles: Vehicle[] = [
    { id: 'RT-014', code: 'RT-014', plate: 'W-1014', status: 'available', batteryLevel: 8, zone: 'West Hub', latitude: 45.4642, longitude: 9.19, updatedAt: '2026-12-29T22:04:00Z', alert: { severity: 'critical', message: 'Battery critically low' } },
    { id: 'RT-007', code: 'RT-007', plate: 'E-1007', status: 'on_trip', batteryLevel: 17, zone: 'East Route', latitude: 45.4721, longitude: 9.1887, updatedAt: '2026-12-29T22:18:00Z', alert: { severity: 'warning', message: 'Battery running low' } },
    { id: 'RT-002', code: 'RT-002', plate: 'N-1002', status: 'charging', batteryLevel: 54, zone: 'North Charging', latitude: 45.4518, longitude: 9.1975, updatedAt: '2026-12-29T22:28:00Z', alert: null },
  ];

  beforeEach(async () => {
    vehiclesSignal = signal<Vehicle[]>([]);
    statusSignal = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
    errorSignal = signal<string | null>(null);

    await TestBed.configureTestingModule({
      imports: [Overview],
      providers: [
        provideRouter([]),
        {
          provide: VehicleStore,
          useValue: {
            vehicles: vehiclesSignal,
            status: statusSignal,
            error: errorSignal,
            loadVehicles: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Overview);
    element = fixture.nativeElement;
  });

  it('shows total vehicles, action count, and status counts', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    expect(element.textContent).toContain('3');
    expect(element.textContent).toContain('2 need action');
    expect(element.textContent).toContain('1 Available');
    expect(element.textContent).toContain('1 On trip');
    expect(element.textContent).toContain('1 Charging');
  });

  it('orders critical alerts before warning alerts', () => {
    vehiclesSignal.set([vehicles[1], vehicles[0]]);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const links = Array.from(element.querySelectorAll('.needs-action-mobile a'))
      .map(link => link.textContent?.trim());
    expect(links).toEqual(['RT-014', 'RT-007']);
  });

  it('links vehicles needing action to detail routes', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const link = Array.from(element.querySelectorAll('a'))
      .find(anchor => anchor.textContent?.trim() === 'RT-014') as HTMLAnchorElement;
    expect(link?.getAttribute('href')).toBe('/dashboard/vehicles/RT-014');
  });

  it('shows loading state and loads vehicles on first view', () => {
    statusSignal.set('loading');
    fixture.detectChanges();

    expect(element.textContent).toContain('Loading vehicles');
  });

  it('shows error state and retries', () => {
    statusSignal.set('error');
    errorSignal.set('Unable to load vehicles');
    fixture.detectChanges();

    expect(element.textContent).toContain('Unable to load vehicles');
    const retryButton = Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Retry')) as HTMLButtonElement;
    retryButton.click();

    expect(TestBed.inject(VehicleStore).loadVehicles).toHaveBeenCalledOnce();
  });

  it('shows mobile cards and desktop table visibility classes', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    expect(element.querySelector('.needs-action-mobile')?.classList.contains('d-md-none')).toBe(true);
    expect(element.querySelector('.needs-action-table-wrap')?.classList.contains('d-none')).toBe(true);
    expect(element.querySelector('.needs-action-table-wrap')?.classList.contains('d-md-block')).toBe(true);
  });

  it('loads vehicles when the store is idle', () => {
    fixture.detectChanges();
    expect(TestBed.inject(VehicleStore).loadVehicles).toHaveBeenCalledOnce();
  });
});
