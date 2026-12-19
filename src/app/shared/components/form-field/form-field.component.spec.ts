import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { FormFieldComponent } from './form-field.component';
import { CustomInputComponent } from '../custom-input/custom-input.component';

@Component({
  standalone: true,
  imports: [FormFieldComponent, CustomInputComponent],
  template: `
    <app-form-field
      [label]="label()"
      [forId]="forId()"
      [required]="required()"
      [hint]="hint()"
      [error]="error()"
    >
      <a labelAction href="#forgot">Forgot?</a>
      <app-custom-input [id]="inputId()" type="email" placeholder="you@example.com" />
    </app-form-field>
  `
})
class TestHostComponent {
  readonly label = signal('Email');
  readonly forId = signal('');
  readonly inputId = signal('');
  readonly required = signal(true);
  readonly hint = signal('Helper text');
  readonly error = signal('');
}

describe('FormFieldComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render label, required asterisk, hint, and labelAction slot', () => {
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    const action: HTMLAnchorElement = fixture.nativeElement.querySelector('[labelAction]');
    const hint: HTMLParagraphElement = fixture.nativeElement.querySelector('p');

    expect(label.textContent).toContain('Email');
    expect(label.textContent).toContain('*');
    expect(action?.textContent?.trim()).toBe('Forgot?');
    expect(hint?.textContent?.trim()).toBe('Helper text');
  });

  it('should auto-link label[for] to projected app-custom-input id and hint aria-describedby', () => {
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const hint: HTMLParagraphElement = fixture.nativeElement.querySelector('p');

    expect(label.getAttribute('for')).toBeTruthy();
    expect(label.getAttribute('for')).toBe(input.getAttribute('id'));
    expect(input.getAttribute('aria-describedby')).toBe(hint.getAttribute('id'));
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('should replace hint with alert error and mark projected input invalid', () => {
    host.error.set('Invalid email');
    fixture.detectChanges();

    const alert: HTMLElement | null = fixture.nativeElement.querySelector('[role="alert"]');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    expect(alert?.textContent?.trim()).toBe('Invalid email');
    expect(fixture.nativeElement.textContent).not.toContain('Helper text');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(alert?.getAttribute('id'));
    expect(input.classList.contains('!border-rose-500')).toBe(true);
  });

  it('should prefer explicit forId over auto-registered control id', () => {
    host.forId.set('custom-email-id');
    fixture.detectChanges();

    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    expect(label.getAttribute('for')).toBe('custom-email-id');
  });
});
