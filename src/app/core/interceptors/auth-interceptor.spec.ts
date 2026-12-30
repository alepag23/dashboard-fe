import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { authInterceptor } from './auth-interceptor';
import { environment } from '../../../environments/envirornment-local';

describe('authInterceptor', () => {
  const router = { navigate: vi.fn() };
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    router.navigate.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: router }],
    });
  });

  it('forwards requests with credentials enabled', async () => {
    const request = new HttpRequest('GET', '/vehicles');
    let forwardedRequest: HttpRequest<unknown> | undefined;

    await firstValueFrom(interceptor(request, forwarded => {
      forwardedRequest = forwarded;
      return of(new HttpResponse({ body: null }));
    }));

    expect(forwardedRequest?.withCredentials).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('redirects to login for unauthorized requests outside session check', async () => {
    const request = new HttpRequest('GET', '/vehicles');
    const unauthorized = new HttpErrorResponse({ status: 401 });

    await expect(firstValueFrom(interceptor(request, () => throwError(() => unauthorized))))
      .rejects.toBe(unauthorized);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('does not redirect for unauthorized session checks or unrelated errors', async () => {
    const sessionUrl = `${environment.apiPath + environment.apiUrlAuth}/checkSession`;
    const sessionRequest = new HttpRequest('GET', sessionUrl);
    const unauthorized = new HttpErrorResponse({ status: 401 });

    await expect(firstValueFrom(interceptor(sessionRequest, () => throwError(() => unauthorized))))
      .rejects.toBe(unauthorized);
    await expect(firstValueFrom(interceptor(
      new HttpRequest('GET', '/vehicles'),
      () => throwError(() => new HttpErrorResponse({ status: 500 })),
    ))).rejects.toMatchObject({ status: 500 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
