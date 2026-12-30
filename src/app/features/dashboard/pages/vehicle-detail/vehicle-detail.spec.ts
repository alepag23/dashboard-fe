import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { VehicleDetail } from './vehicle-detail';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { Vehicle } from '../../../../shared/models/vehicle-model';

describe('VehicleDetail', () => {
  let fixture: ComponentFixture<VehicleDetail>;
  let selectedVehicleSignal: ReturnType<typeof signal<Vehicle | undefined>>;
  let statusSignal: ReturnType<typeof signal<'idle' | 'loading' | 'loaded' | 'error'>>;
  let errorSignal: ReturnType<typeof signal<string | null>>;

  const vehicle: Vehicle = {
    id: 'RT-014',
    code: 'RT-014',
    plate: 'W-1014',
    status: 'available',
    batteryLevel: 8,
    zone: 'West Hub',
    latitude: 45.4642,
    longitude: 9.19,
    updatedAt: '2026-12-29T22:04:00Z',
    alert: { severity: 'critical', message: 'Battery critically low' },
  };

  beforeEach(async () => {
    selectedVehicleSignal = signal<Vehicle | undefined>(undefined);
    statusSignal = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
    errorSignal = signal<string | null>(null);

    await TestBed.configureTestingModule({
      imports: [VehicleDetail],
      providers: [
        provideRouter([]),
        {
          provide: VehicleStore,
          useValue: {
            selectedVehicle: selectedVehicleSignal,
            status: statusSignal,
            error: errorSignal,
            loadVehicle: vi.fn(),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: 'RT-014' })),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleDetail);
  });

  it('loads and shows vehicle details, alerts, and exact update time', async () => {
    selectedVehicleSignal.set(vehicle);
    statusSignal.set('loaded');

    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('RT-014');
    expect(element.textContent).toContain('Available');
    expect(element.textContent).toContain('W-1014');
    expect(element.textContent).toContain('8%');
    expect(element.textContent).toContain('West Hub');
    expect(element.textContent).toContain('Critical');
    expect(element.textContent).toContain('Battery critically low');

    const time = element.querySelector('time') as HTMLTimeElement;
    expect(time.getAttribute('datetime')).toBe(vehicle.updatedAt);
    expect(time.textContent).toContain('Dec 29, 2026');
  });

  it('shows a back link for unknown vehicle IDs', async () => {
    statusSignal.set('loaded');
    selectedVehicleSignal.set(undefined);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Vehicle not found');
    const links = Array.from(element.querySelectorAll('a'));
    const link = links.find(anchor => anchor.textContent?.includes('Back to vehicles')) as HTMLAnchorElement;
    expect(link?.getAttribute('href')).toBe('/dashboard/vehicles');
  });

  it('shows loading state', () => {
    statusSignal.set('loading');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Loading vehicle');
  });

  it('renders warning and clear alert states', () => {
    statusSignal.set('loaded');
    selectedVehicleSignal.set({
      ...vehicle,
      batteryLevel: 17,
      alert: { severity: 'warning', message: 'Battery running low' },
    });
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Warning');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Battery running low');

    selectedVehicleSignal.set({ ...vehicle, alert: null });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No active alerts');
  });

  it('formats all supported vehicle statuses', () => {
    const component = fixture.componentInstance;

    expect(component['statusLabel']('available')).toBe('Available');
    expect(component['statusLabel']('on_trip')).toBe('On trip');
    expect(component['statusLabel']('charging')).toBe('Charging');
    expect(component['statusLabel']('maintenance')).toBe('Maintenance');
    expect(component['statusLabel']('offline')).toBe('Offline');
  });

  it('formats relative time across minute, hour, day, future, and invalid values', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-30T12:00:00Z'));
    const relativeTime = fixture.componentInstance['relativeTime'].bind(fixture.componentInstance);

    expect(relativeTime('2026-12-30T11:59:30Z')).toBe('Just now');
    expect(relativeTime('2026-12-30T11:59:00Z')).toBe('1 minute ago');
    expect(relativeTime('2026-12-30T11:58:00Z')).toBe('2 minutes ago');
    expect(relativeTime('2026-12-30T11:00:00Z')).toBe('1 hour ago');
    expect(relativeTime('2026-12-30T10:00:00Z')).toBe('2 hours ago');
    expect(relativeTime('2026-12-29T12:00:00Z')).toBe('1 day ago');
    expect(relativeTime('2026-12-28T12:00:00Z')).toBe('2 days ago');
    expect(relativeTime('2026-12-30T12:01:00Z')).toBe('Just now');
    expect(relativeTime('not-a-date')).toBe('Unknown time');

    vi.useRealTimers();
  });

  it('returns the original update value when the exact date is invalid', () => {
    expect(fixture.componentInstance['exactDate']('not-a-date')).toBe('not-a-date');
  });

  it('shows error state and retries loading', () => {
    statusSignal.set('error');
    errorSignal.set('Unable to load vehicle');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Unable to load vehicle');
    const retryButton = Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Retry')) as HTMLButtonElement;
    retryButton.click();
    expect(TestBed.inject(VehicleStore).loadVehicle).toHaveBeenCalledWith('RT-014');
  });

  it('shows a button that links back to the vehicle list', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const link = fixture.nativeElement.querySelector('.vehicle-detail-page__back') as HTMLAnchorElement;
    expect(link.textContent).toContain('Back to vehicles');
    expect(link.getAttribute('href')).toBe('/dashboard/vehicles');
  });
});
