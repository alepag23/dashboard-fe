import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { firstValueFrom, throwError } from 'rxjs';
import { vi } from 'vitest';

import { errorInterceptor } from './error-interceptor';
import { NotificationService } from '../services/notification-service';

describe('errorInterceptor', () => {
  const notificationService = { error: vi.fn() };
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => errorInterceptor(req, next));

  beforeEach(() => {
    notificationService.error.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: NotificationService, useValue: notificationService }],
    });
  });

  it('notifies with the API error and rethrows the original HTTP error', async () => {
    const request = new HttpRequest('GET', '/vehicles');
    const httpError = new HttpErrorResponse({
      status: 400,
      error: { message: 'Invalid vehicle request' },
    });

    await expect(firstValueFrom(interceptor(request, () => throwError(() => httpError))))
      .rejects.toBe(httpError);
    expect(notificationService.error).toHaveBeenCalledWith('Invalid vehicle request');
  });
});
