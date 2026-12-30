import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { vi } from 'vitest';

import { authGuard } from './auth-guard';
import { AuthStore } from '../stores/auth-store';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));
  const status = signal<'idle' | 'loading' | 'authenticated' | 'unauthenticated'>('idle');
  const loginUrl = { path: '/login' };
  const router = { parseUrl: vi.fn(() => loginUrl) };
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

  it('allows authenticated users', async () => {
    status.set('authenticated');

    await expect(firstValueFrom(runGuard())).resolves.toBe(true);
    expect(router.parseUrl).not.toHaveBeenCalled();
  });

  it('waits until authentication state is settled and redirects guests', async () => {
    const result = firstValueFrom(runGuard());
    status.set('loading');
    status.set('unauthenticated');

    await expect(result).resolves.toBe(loginUrl);
    expect(router.parseUrl).toHaveBeenCalledWith('/login');
  });
});
