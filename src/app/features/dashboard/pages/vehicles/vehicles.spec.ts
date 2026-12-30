import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { vi } from 'vitest';

import { Vehicles } from './vehicles';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { Vehicle } from '../../../../shared/models/vehicle-model';

describe('Vehicles', () => {
  let fixture: ComponentFixture<Vehicles>;
  let element: HTMLElement;
  let vehiclesSignal: ReturnType<typeof signal<Vehicle[]>>;
  let statusSignal: ReturnType<typeof signal<'idle' | 'loading' | 'loaded' | 'error'>>;
  let errorSignal: ReturnType<typeof signal<string | null>>;

  const vehicles: Vehicle[] = [
    { id: 'RT-014', code: 'RT-014', plate: 'W-1014', status: 'available', batteryLevel: 8, zone: 'West Hub', updatedAt: '2026-12-29T22:04:00Z', alert: { severity: 'critical', message: 'Battery critically low' } },
    { id: 'RT-007', code: 'RT-007', plate: 'E-1007', status: 'on_trip', batteryLevel: 17, zone: 'East Route', updatedAt: '2026-12-29T22:18:00Z', alert: { severity: 'warning', message: 'Battery running low' } },
    { id: 'RT-015', code: 'RT-015', plate: 'E-1015', status: 'charging', batteryLevel: 9, zone: 'East Charging', updatedAt: '2026-12-29T22:02:00Z', alert: null },
  ];

  beforeEach(async () => {
    vehiclesSignal = signal<Vehicle[]>([]);
    statusSignal = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
    errorSignal = signal<string | null>(null);

    await TestBed.configureTestingModule({
      imports: [Vehicles],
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

    fixture = TestBed.createComponent(Vehicles);
    element = fixture.nativeElement;
  });

  it('filters by code or plate while typing', async () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component['searchQuery'].set('1007');
    fixture.detectChanges();

    expect(element.textContent).toContain('RT-007');
    expect(element.textContent).not.toContain('RT-014');
  });

  it('filters by status and combines search with status', async () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component['statusFilter'].set('available');
    fixture.detectChanges();
    expect(element.textContent).toContain('RT-014');
    expect(element.textContent).not.toContain('RT-007');

    component['searchQuery'].set('not found');
    fixture.detectChanges();
    expect(element.textContent).toContain('No vehicles match');
  });

  it('shows no-match state and can clear filters', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component['searchQuery'].set('unknown');
    fixture.detectChanges();
    expect(element.textContent).toContain('No vehicles match');

    const clearButton = Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Clear filters')) as HTMLButtonElement;
    clearButton.click();
    fixture.detectChanges();
    expect(element.textContent).toContain('RT-014');
  });

  it('shows loading state', () => {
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

  it('links vehicle codes to the detail route', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    const link = Array.from(element.querySelectorAll('a'))
      .find(anchor => anchor.textContent?.trim() === 'RT-014') as HTMLAnchorElement;
    expect(link?.getAttribute('href')).toBe('/dashboard/vehicles/RT-014');
  });

  it('uses mobile cards with Bootstrap desktop table visibility classes', () => {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();

    expect(element.querySelector('.vehicle-mobile')?.classList.contains('d-md-none')).toBe(true);
    expect(element.querySelector('.vehicle-table-wrap')?.classList.contains('d-none')).toBe(true);
    expect(element.querySelector('.vehicle-table-wrap')?.classList.contains('d-md-block')).toBe(true);
  });
});
