import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Dashboard } from './dashboard';
import { AuthStore } from '../../core/stores/auth-store';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  const authStore = { logout: vi.fn() };
  let breakpointState: Subject<BreakpointState>;

  beforeEach(async () => {
    breakpointState = new Subject<BreakpointState>();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should provide a map link in the navigation', () => {
    const mapLink = fixture.nativeElement.querySelector('a[href="/dashboard/map"]');

    expect(mapLink?.textContent).toContain('Map');
  });
});
