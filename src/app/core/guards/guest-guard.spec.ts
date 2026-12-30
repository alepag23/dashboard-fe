import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { vi } from 'vitest';

import { guestGuard } from './guest-guard';
import { AuthStore } from '../stores/auth-store';

describe('guestGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => guestGuard(...guardParameters));
  const status = signal<'idle' | 'loading' | 'authenticated' | 'unauthenticated'>('idle');
  const dashboardUrl = { path: '/dashboard' };
  const router = { parseUrl: vi.fn(() => dashboardUrl) };
  const runGuard = () => executeGuard(
    {} as ActivatedRouteSnapshot,
    {} as RouterStateSnapshot,
  ) as Observable<boolean | UrlTree>;

  beforeEach(() => {
    status.set('idle');
    router.parseUrl.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthStore, useValue: { status } },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('allows unauthenticated guests', async () => {
    status.set('unauthenticated');

    await expect(firstValueFrom(runGuard())).resolves.toBe(true);
    expect(router.parseUrl).not.toHaveBeenCalled();
  });

  it('waits until authentication state is settled and redirects signed-in users', async () => {
    const result = firstValueFrom(runGuard());
    status.set('loading');
    status.set('authenticated');

    await expect(result).resolves.toBe(dashboardUrl);
    expect(router.parseUrl).toHaveBeenCalledWith('/dashboard');
  });
});
