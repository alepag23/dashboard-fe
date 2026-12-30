import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { VehicleDetail } from './vehicle-detail';

describe('VehicleDetail', () => {
  let fixture: ComponentFixture<VehicleDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleDetail],
      providers: [
        provideRouter([]),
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

  it('shows a button that links back to the vehicle list', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const link = fixture.nativeElement.querySelector('.vehicle-detail-page__back') as HTMLAnchorElement;
    expect(link.textContent).toContain('Back to vehicles');
    expect(link.getAttribute('href')).toBe('/dashboard/vehicles');
  });
});
