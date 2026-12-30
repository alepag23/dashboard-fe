import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { vi } from 'vitest';

import { Vehicles } from './vehicles';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { Vehicle } from '../../../../shared/models/vehicle-model';

@Component({ template: '' })
class VehicleDetailStub {}

describe('Vehicles', () => {
  let fixture: ComponentFixture<Vehicles>;
  let element: HTMLElement;
  let vehiclesSignal: ReturnType<typeof signal<Vehicle[]>>;
  let statusSignal: ReturnType<typeof signal<'idle' | 'loading' | 'loaded' | 'error'>>;
  let errorSignal: ReturnType<typeof signal<string | null>>;

  const vehicles: Vehicle[] = [
    { id: 'RT-014', code: 'RT-014', plate: 'W-1014', status: 'available', batteryLevel: 8, zone: 'West Hub', latitude: 45.4642, longitude: 9.19, updatedAt: '2026-12-29T22:04:00Z', alert: { severity: 'critical', message: 'Battery critically low' } },
    { id: 'RT-007', code: 'RT-007', plate: 'E-1007', status: 'on_trip', batteryLevel: 17, zone: 'East Route', latitude: 45.4721, longitude: 9.1887, updatedAt: '2026-12-29T22:18:00Z', alert: { severity: 'warning', message: 'Battery running low' } },
    { id: 'RT-015', code: 'RT-015', plate: 'E-1015', status: 'charging', batteryLevel: 9, zone: 'East Charging', latitude: 45.4518, longitude: 9.1975, updatedAt: '2026-12-29T22:02:00Z', alert: null },
  ];

  beforeEach(async () => {
    vehiclesSignal = signal<Vehicle[]>([]);
    statusSignal = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
    errorSignal = signal<string | null>(null);

    await TestBed.configureTestingModule({
      imports: [Vehicles],
      providers: [
        provideRouter([{ path: 'dashboard/vehicles/:id', component: VehicleDetailStub }]),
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

  async function showVehicles(): Promise<void> {
    vehiclesSignal.set(vehicles);
    statusSignal.set('loaded');
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function vehicleLinks(): string[] {
    return Array.from(element.querySelectorAll('.vehicle-table a'))
      .map((anchor) => anchor.textContent?.trim() ?? '');
  }

  it('renders a searchable Material table with vehicle details', async () => {
    await showVehicles();

    expect(element.querySelector('input[type="search"]')?.getAttribute('aria-label'))
      .toBe('Search by vehicle code or plate');
    expect(Array.from(element.querySelectorAll('th')).map((header) => header.textContent?.trim()))
      .toEqual(['Code', 'Plate', 'Status', 'Battery', 'Zone']);
    expect(vehicleLinks()).toEqual(['RT-014', 'RT-007', 'RT-015']);
    expect(element.textContent).toContain('Critical');
    expect(element.querySelector('.vehicle-table-wrap')?.getAttribute('tabindex')).toBe('0');
  });

  it('filters by vehicle code and plate while typing', async () => {
    await showVehicles();
    const searchInput = element.querySelector('input[type="search"]') as HTMLInputElement;

    searchInput.value = '1007';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(vehicleLinks()).toEqual(['RT-007']);

    searchInput.value = 'RT-015';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(vehicleLinks()).toEqual(['RT-015']);
  });

  it('combines status and search filters', async () => {
    await showVehicles();
    const component = fixture.componentInstance;

    component['updateStatus']('available');
    fixture.detectChanges();
    expect(vehicleLinks()).toEqual(['RT-014']);

    component['searchQuery'].set('not found');
    fixture.detectChanges();
    expect(element.textContent).toContain('No vehicles match');
  });

  it('shows no-match state and clears filters', async () => {
    await showVehicles();
    const component = fixture.componentInstance;
    component['searchQuery'].set('unknown');
    fixture.detectChanges();

    expect(element.textContent).toContain('No vehicles match');
    const clearButton = Array.from(element.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Clear filters')) as HTMLButtonElement;
    clearButton.click();
    fixture.detectChanges();

    expect(vehicleLinks()).toEqual(['RT-014', 'RT-007', 'RT-015']);
  });

  it('shows the loading state while loading or idle', () => {
    fixture.detectChanges();
    expect(element.textContent).toContain('Loading vehicles');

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
      .find((button) => button.textContent?.includes('Retry')) as HTMLButtonElement;
    retryButton.click();

    expect(TestBed.inject(VehicleStore).loadVehicles).toHaveBeenCalledOnce();
  });

  it('links vehicle codes to their detail pages', async () => {
    await showVehicles();

    const link = Array.from(element.querySelectorAll('a'))
      .find((anchor) => anchor.textContent?.trim() === 'RT-014') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/dashboard/vehicles/RT-014');
  });

  it('navigates to vehicle details when a row is clicked', async () => {
    await showVehicles();
    const row = element.querySelector('.vehicle-table tr.mat-mdc-row') as HTMLTableRowElement;

    row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/dashboard/vehicles/RT-014');
  });

  it('keeps the vehicle code link navigable without triggering the row handler', async () => {
    await showVehicles();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    const link = Array.from(element.querySelectorAll<HTMLAnchorElement>('.vehicle-table a'))
      .find((anchor) => anchor.textContent?.trim() === 'RT-007')!;

    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(link.getAttribute('href')).toBe('/dashboard/vehicles/RT-007');
    expect(navigateSpy).toHaveBeenCalledOnce();
    expect(router.url).toBe('/dashboard/vehicles/RT-007');
  });

  it('does not navigate when the user has selected text in a row', async () => {
    await showVehicles();
    const row = element.querySelector('.vehicle-table tr.mat-mdc-row') as HTMLTableRowElement;
    const selection = document.getSelection();
    const range = document.createRange();
    range.selectNodeContents(row.querySelector('td')!);
    selection?.removeAllRanges();
    selection?.addRange(range);

    row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    selection?.removeAllRanges();

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
