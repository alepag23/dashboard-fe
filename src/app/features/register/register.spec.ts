import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Register } from './register';
import { AuthStore } from '../../core/stores/auth-store';
import { provideRouter } from '@angular/router';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let element: HTMLElement;
  const mockAuthStore = {
    register: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: AuthStore, useValue: mockAuthStore },
        provideRouter([]),
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    vi.clearAllMocks();
    await fixture.whenStable();
  });

  function fillValidForm() {
    const form = component['registerForm'];
    form.name().value.set('Jhon');
    form.surname().value.set('Black');
    form.email().value.set('jhon.black@example.com');
    form.password().value.set('password123');
    form.confirmPassword().value.set('password123');
    fixture.detectChanges();
  }

  function submitForm() {
    const formElement = element.querySelector('form');
    expect(formElement).not.toBeNull();
    formElement?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link existing users to login', () => {
    const link = element.querySelector('a[routerLink="/login"]');

    expect(link?.textContent?.trim()).toBe('Already have an account? Log in');
    expect(link?.getAttribute('href')).toBe('/login');
  });

  it('should initialize form as invalid and submit disabled', () => {
    const submitBtn = element.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(component['registerForm']().invalid()).toBeTruthy();
    expect(submitBtn.disabled).toBeTruthy();
  });

  it('should validate name format correctly', () => {
    const nameField = component['registerForm'].name;

    // empty field
    nameField().value.set('');
    fixture.detectChanges();
    expect(nameField().invalid()).toBeTruthy();

    //valid field
    nameField().value.set('Jhon');
    fixture.detectChanges();
    expect(nameField().valid()).toBeTruthy();

  });

  it('should validate surname format correctly', () => {
    const surnameField = component['registerForm'].surname;

    // set invalid field
    surnameField().value.set('');
    fixture.detectChanges();
    expect(surnameField().invalid()).toBeTruthy();

    // set valid field
    surnameField().value.set('Jhon');
    fixture.detectChanges();
    expect(surnameField().valid()).toBeTruthy();
  });

  it('should validate email format correctly', () => {
    const emailField = component['registerForm'].email;

    // set invalid email
    emailField().value.set('test-invalid-data');
    fixture.detectChanges();
    expect(emailField().invalid()).toBeTruthy();

    // set valid email
    emailField().value.set('test@test');
    fixture.detectChanges();
    expect(emailField().valid()).toBeTruthy();
  });

  it('should validate password length and require matching passwords', () => {
    const passwordField = component['registerForm'].password;
    const confirmPassword = component['registerForm'].confirmPassword;

    passwordField().value.set('123');
    fixture.detectChanges();
    expect(passwordField().invalid()).toBeTruthy();
    const minLengthError = passwordField().errors().find(e => e.message === 'At least 8 characters');
    expect(minLengthError).toBeDefined();

    passwordField().value.set('12345678');
    confirmPassword().value.set('different');
    fixture.detectChanges();
    expect(passwordField().valid()).toBeTruthy();
    expect(confirmPassword().invalid()).toBeTruthy();
    expect(confirmPassword().errors().some(e => e.message === 'Passwords do not match')).toBeTruthy();

    confirmPassword().value.set('12345678');
    fixture.detectChanges();
    expect(confirmPassword().valid()).toBeTruthy();
  });

  it('should enable form and submit button when all fields are valid', () => {
    const form = component['registerForm'];

    fillValidForm();

    const submitBtn = element.querySelector('button[type="submit"]') as HTMLButtonElement;

    expect(form().valid()).toBeTruthy();
    expect(submitBtn.disabled).toBeFalsy();
  });

  it('should not call authStore.register when the form is invalid', async () => {
    submitForm();
    await fixture.whenStable();

    expect(mockAuthStore.register).not.toHaveBeenCalled();
  });

  it('should register valid data without the confirmation password', async () => {
    fillValidForm();
    submitForm();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockAuthStore.register).toHaveBeenCalledTimes(1);
    expect(mockAuthStore.register).toHaveBeenCalledWith({
      name: 'Jhon',
      surname: 'Black',
      email: 'jhon.black@example.com',
      password: 'password123',
    });
    expect(element.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Register');
  });

  it('should display correct validation error messages when fields are empty vs invalid', () => {
    const form = component['registerForm'];

    // Empty fields
    form.name().value.set('');
    form.surname().value.set('');
    form.email().value.set('');
    form.password().value.set('');
    form.confirmPassword().value.set('');

    [form.name(), form.surname(), form.email(), form.password(), form.confirmPassword()].forEach(f => f.markAsTouched());

    fixture.detectChanges();

    let matErrorElements = element.querySelectorAll('mat-error');
    let errorMessages = Array.from(matErrorElements).map(err => err.textContent?.trim());

    expect(errorMessages).toEqual([
      'Name is required',
      'Surname is required',
      'Email is required',
      'Password is required',
      'Confirm Password is required',
    ]);

    // Invalid fields
    form.name().value.set('Jhon');
    form.surname().value.set('Black');
    form.email().value.set('invalid-email');
    form.password().value.set('123');
    form.confirmPassword().value.set('456');

    fixture.detectChanges();

    matErrorElements = element.querySelectorAll('mat-error');
    errorMessages = Array.from(matErrorElements).map(err => err.textContent?.trim());

    expect(errorMessages).toEqual([
      'Enter a valid email',
      'At least 8 characters',
      'Passwords do not match',
    ]);
  });
});
