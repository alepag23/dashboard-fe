import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { MatSidenav } from '@angular/material/sidenav';
import { BreakpointObserver } from '@angular/cdk/layout';
import { vi } from 'vitest';
import { of } from 'rxjs';

import { Dashboard } from './dashboard';
import { AuthStore } from '../../core/stores/auth-store';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  const authStore = { logout: vi.fn() };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: authStore },
        {
          provide: BreakpointObserver,
          useValue: {
            observe: () => of({ matches: true, breakpoints: {} }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows Fleet navigation and logout', async () => {
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Fleet');
    expect(element.textContent).toContain('Overview');
    expect(element.textContent).toContain('Vehicles');
    expect(element.textContent).toContain('Logout');
  });

  it('uses an over drawer on mobile', async () => {
    await fixture.whenStable();

    const drawer = fixture.debugElement.query(By.directive(MatSidenav)).componentInstance as MatSidenav;
    expect(drawer.mode).toBe('over');
    expect(drawer.opened).toBe(false);
  });

  it('logout delegates to the existing auth store', () => {
    component.logout();

    expect(authStore.logout).toHaveBeenCalledOnce();
  });

  it('closes the mobile navigation when a route link is selected', () => {
    const drawer = fixture.debugElement.query(By.directive(MatSidenav)).componentInstance as MatSidenav;
    const closeSpy = vi.spyOn(drawer, 'close');
    drawer.open();
    fixture.detectChanges();

    component.closeNavigationOnMobile(drawer);

    expect(closeSpy).toHaveBeenCalledOnce();
  });

  it('provides a dedicated scroll region for main content', () => {
    const content = fixture.nativeElement.querySelector('.fleet-content');
    const sidenavContent = fixture.nativeElement.querySelector('mat-sidenav-content');

    expect(content).toBeTruthy();
    expect(sidenavContent).toBeTruthy();
  });
});
