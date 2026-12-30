import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../services/auth-service';
import { NotificationService } from '../services/notification-service';
import { AuthStore } from './auth-store';
import { LoginReq, RegisterReq, SessionResponse, User } from '../../shared/models/auth-model';

describe('AuthStore', () => {
  const user: User = {
    id: 1,
    name: 'Alex',
    surname: 'Operator',
    email: 'alex@example.com',
    createdAt: '2026-01-01T00:00:00Z',
  };
  const credentials: LoginReq = { email: user.email, password: 'password123' };
  const registration: RegisterReq = {
    name: user.name,
    surname: user.surname,
    email: user.email,
    password: 'password123',
  };
  const authService = {
    checkSession: vi.fn((): ReturnType<AuthService['checkSession']> =>
      of({ authenticated: false, user: null })),
    login: vi.fn((): ReturnType<AuthService['login']> => of(user)),
    register: vi.fn((): ReturnType<AuthService['register']> => of(user)),
    logout: vi.fn((): ReturnType<AuthService['logout']> => of(undefined)),
  };
  const router = { navigate: vi.fn() };
  const notificationService = { success: vi.fn() };
  let store: InstanceType<typeof AuthStore>;

  beforeEach(() => {
    vi.resetAllMocks();
    authService.checkSession.mockReturnValue(of({ authenticated: false, user: null }));
    authService.login.mockReturnValue(of(user));
    authService.register.mockReturnValue(of(user));
    authService.logout.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
        { provide: NotificationService, useValue: notificationService },
      ],
    });
    store = TestBed.inject(AuthStore);
  });

  async function settle(): Promise<void> {
    await vi.waitFor(() => expect(store.status()).not.toBe('loading'));
  }

  it('checks the current session on initialization and exposes unauthenticated state', async () => {
    await settle();

    expect(authService.checkSession).toHaveBeenCalledOnce();
    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
    expect(store.isAuth()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(store.currentUser()).toBeNull();
  });

  it('restores an authenticated session and handles an unauthenticated response', async () => {
    authService.checkSession.mockReturnValueOnce(of<SessionResponse>({ authenticated: true, user }));
    store.checkSession();
    await settle();

    expect(store.status()).toBe('authenticated');
    expect(store.currentUser()).toEqual(user);
    expect(store.isAuth()).toBe(true);

    authService.checkSession.mockReturnValueOnce(of<SessionResponse>({ authenticated: true, user: null }));
    store.checkSession();
    await settle();
    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
  });

  it('clears the session after a session-check error', async () => {
    authService.checkSession.mockReturnValueOnce(throwError(() => new Error('unavailable')));
    store.checkSession();
    await settle();

    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
  });

  it('logs in, navigates to dashboard, and notifies on success', async () => {
    store.login(credentials);
    await settle();

    expect(authService.login).toHaveBeenCalledWith(credentials);
    expect(store.user()).toEqual(user);
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(notificationService.success).toHaveBeenCalledWith('Login success');
  });

  it('clears the user after a login error', async () => {
    authService.login.mockReturnValueOnce(throwError(() => new Error('rejected')));
    store.login(credentials);
    await settle();

    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
  });

  it('registers, navigates to dashboard, and notifies on success', async () => {
    store.register(registration);
    await settle();

    expect(authService.register).toHaveBeenCalledWith(registration);
    expect(store.user()).toEqual(user);
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(notificationService.success).toHaveBeenCalledWith('Account created successfully!');
  });

  it('clears the user after a registration error', async () => {
    authService.register.mockReturnValueOnce(throwError(() => new Error('rejected')));
    store.register(registration);
    await settle();

    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
  });

  it('logs out and navigates to login on success', async () => {
    store.logout();
    await settle();

    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('keeps state unchanged when logout fails', async () => {
    authService.logout.mockReturnValueOnce(throwError(() => new Error('unavailable')));
    store.logout();
    await vi.waitFor(() => expect(authService.logout).toHaveBeenCalledOnce());

    expect(store.status()).toBe('unauthenticated');
    expect(store.user()).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
