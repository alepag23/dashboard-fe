import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingState } from './loading-state';

describe('LoadingState', () => {
  let fixture: ComponentFixture<LoadingState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingState],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingState);
    await fixture.whenStable();
  });

  it('renders the shared loading message', async () => {
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Loading...');
  });
});
