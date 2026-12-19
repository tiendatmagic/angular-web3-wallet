import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CustomInputComponent } from './custom-input.component';

describe('CustomInputComponent', () => {
  let component: CustomInputComponent;
  let fixture: ComponentFixture<CustomInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomInputComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomInputComponent);
    component = fixture.componentInstance;
  });

  it('should emit valueChange and call CVA onChange on input', () => {
    const onChangeSpy = vi.fn();
    const emitSpy = vi.spyOn(component.valueChange, 'emit');
    component.registerOnChange(onChangeSpy);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'alice@example.com';
    input.dispatchEvent(new Event('input'));

    expect(component.val()).toBe('alice@example.com');
    expect(onChangeSpy).toHaveBeenCalledWith('alice@example.com');
    expect(emitSpy).toHaveBeenCalledWith('alice@example.com');
  });

  it('should toggle password visibility when type is password', () => {
    component.type = 'password';
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const toggleBtn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="button"]');

    expect(input.type).toBe('password');
    expect(input.classList.contains('form-input-password')).toBe(true);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

    toggleBtn.click();
    fixture.detectChanges();

    expect(input.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('should hide password toggle button when showPasswordToggle is false', () => {
    component.type = 'password';
    component.showPasswordToggle = false;
    fixture.detectChanges();

    const toggleBtn = fixture.nativeElement.querySelector('button[type="button"]');
    expect(toggleBtn).toBeNull();
  });

  it('should render prefixIcon and suffixIcon with proper padding classes', () => {
    component.prefixIcon = 'mail';
    component.suffixIcon = 'check';
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const icons = fixture.nativeElement.querySelectorAll('app-icon');

    expect(icons.length).toBe(2);
    expect(input.classList.contains('pl-10')).toBe(true);
    expect(input.classList.contains('form-input-password')).toBe(true);
  });

  it('should apply invalid attributes and border class when invalid is true', () => {
    component.invalid = true;
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList.contains('!border-rose-500')).toBe(true);
  });

  it('should ignore input events when readonly or disabled', () => {
    const emitSpy = vi.spyOn(component.valueChange, 'emit');
    component.readonly = true;
    component.writeValue('initial');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'changed';
    input.dispatchEvent(new Event('input'));

    expect(component.val()).toBe('initial');
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should render textarea when type is textarea', () => {
    component.type = 'textarea';
    component.rows = 5;
    fixture.detectChanges();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    expect(textarea).toBeTruthy();
    expect(textarea.rows).toBe(5);
  });
});
