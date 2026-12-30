import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { vi } from 'vitest';

import { NotificationService } from './notification-service';

describe('NotificationService', () => {
  let service: NotificationService;
  const snackBar = { open: vi.fn() };

  beforeEach(() => {
    snackBar.open.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: MatSnackBar, useValue: snackBar }],
    });
    service = TestBed.inject(NotificationService);
  });

  it('shows success notifications with the standard success presentation', () => {
    service.success('Vehicle saved');

    expect(snackBar.open).toHaveBeenCalledWith('Vehicle saved', 'Close', {
      panelClass: ['snack-success'],
      duration: 6000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  });

  it('shows error notifications for longer than success notifications', () => {
    service.error('Unable to save vehicle');

    expect(snackBar.open).toHaveBeenCalledWith('Unable to save vehicle', 'Close', {
      panelClass: ['snack-error'],
      duration: 8000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  });
});
