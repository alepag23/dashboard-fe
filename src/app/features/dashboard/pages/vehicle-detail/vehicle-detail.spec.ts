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
