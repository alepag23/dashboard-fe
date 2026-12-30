import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  let fixture: ComponentFixture<ErrorState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorState],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorState);
    await fixture.whenStable();
  });

  it('renders an error and emits retry', () => {
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);

    fixture.nativeElement.querySelector('button').click();

    expect(retry).toHaveBeenCalledOnce();
  });
});
