import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColorPickerComponent, hexToHsv, hsvToHex, normalizeHex } from './color-picker.component';

describe('ColorPickerComponent', () => {
  let component: ColorPickerComponent;
  let fixture: ComponentFixture<ColorPickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorPickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ColorPickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('inline', true);
    fixture.detectChanges();
  });

  it('normalizes 3-digit and 6-digit hex values and round-trips HSV', () => {
    expect(normalizeHex('#F0A')).toBe('#ff00aa');
    expect(normalizeHex('7C3AED')).toBe('#7c3aed');
    expect(normalizeHex('invalid')).toBeNull();

    expect(hsvToHex(hexToHsv('#ff00dd'))).toBe('#ff00dd');
    expect(hsvToHex(hexToHsv('#10b981'))).toBe('#10b981');
  });

  it('selects a preset swatch and emits valueChange', () => {
    let emitted = '';
    component.valueChange.subscribe((hex) => (emitted = hex));

    const swatch = fixture.nativeElement.querySelector(
      'button[aria-label$="#10b981"]'
    ) as HTMLButtonElement;
    swatch.click();
    fixture.detectChanges();

    expect(component.hexSignal()).toBe('#10b981');
    expect(emitted).toBe('#10b981');
  });

  it('accepts valid typed hex input and reverts invalid draft on blur', () => {
    const input = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    input.value = '#06b6d4';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.hexSignal()).toBe('#06b6d4');

    input.value = '#zzzz';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(component.hexDraft()).toBe('#06b6d4');
  });

  it('rotates trigger chevron and sets aria-expanded when popover toggles', () => {
    const popoverFixture = TestBed.createComponent(ColorPickerComponent);
    popoverFixture.detectChanges();

    const trigger = popoverFixture.nativeElement.querySelector(
      'button[popover-trigger]'
    ) as HTMLButtonElement;
    const chevron = trigger.querySelector('app-icon') as HTMLElement;

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(chevron.classList.contains('rotate-180')).toBe(false);

    trigger.click();
    popoverFixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(chevron.classList.contains('rotate-180')).toBe(true);

    trigger.click();
    popoverFixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(chevron.classList.contains('rotate-180')).toBe(false);
  });
});
