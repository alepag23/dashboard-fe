import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthStore } from '../../core/stores/auth-store';
import { Dashboard } from './dashboard';

@Component({ template: '' })
class TestRoute {}

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  const authStore = { logout: vi.fn() };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([
          {
            path: 'dashboard',
            component: TestRoute,
            children: [{ path: 'map', component: TestRoute }],
          },
        ]),
        { provide: AuthStore, useValue: authStore },
        {
          provide: BreakpointObserver,
          useValue: {
            observe: () => of({ matches: false, breakpoints: {} }),
            isMatched: () => false,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
  });

  afterEach(() => {
    authStore.logout.mockClear();
  });

  it('creates the dashboard shell', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('provides links to overview, vehicles, and map', () => {
    const links = fixture.nativeElement.querySelectorAll('a');

    expect(Array.from(links, (link: Element) => link.getAttribute('href'))).toEqual([
      '/dashboard',
      '/dashboard/vehicles',
      '/dashboard/map',
    ]);
  });

  it('closes the mobile drawer after choosing a route', async () => {
    const mapLink = fixture.nativeElement.querySelector('a[href="/dashboard/map"]') as HTMLAnchorElement;
    mapLink.click();
    await fixture.whenStable();

    expect(fixture.componentInstance['mobileNavOpen']()).toBe(false);
  });
});
