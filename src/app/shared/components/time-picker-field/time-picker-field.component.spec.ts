import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimePickerFieldComponent } from './time-picker-field.component';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('TimePickerFieldComponent', () => {
  let component: TimePickerFieldComponent;
  let fixture: ComponentFixture<TimePickerFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimePickerFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimePickerFieldComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    component.close();
  });

  it('should format single-digit hour and minute with leading zeros', () => {
    component.hour = 9;
    component.minute = 5;
    fixture.detectChanges();

    expect(component.formattedHour).toBe('09');
    expect(component.formattedMinute).toBe('05');
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
  });

  it('should render custom portal panel into document.body when opened', () => {
    fixture.detectChanges();

    component.open();
    fixture.detectChanges();

    expect(component.isOpen()).toBe(true);
    const panel = document.body.querySelector('.time-picker-popover');
    expect(panel).toBeTruthy();
    expect(panel?.querySelector('select')).toBeNull();
  });

  it('should emit hourChange and minuteChange without closing panel immediately', () => {
    vi.useFakeTimers();
    try {
      fixture.detectChanges();
      let emittedHour = '';
      let emittedMinute = '';
      component.hourChange.subscribe(h => (emittedHour = h));
      component.minuteChange.subscribe(m => (emittedMinute = m));

      component.open();
      const clickEvent = new MouseEvent('click');

      component.selectHour('14', clickEvent);
      component.selectMinute('35', clickEvent);

      expect(emittedHour).toBe('14');
      expect(emittedMinute).toBe('35');
      expect(component.isOpen()).toBe(true);

      component.onConfirm(clickEvent);
      expect(component.isOpen()).toBe(false);
      expect(document.body.querySelector('.time-picker-popover')?.classList.contains('animate-popover-out')).toBe(true);

      vi.advanceTimersByTime(120);
      expect(document.body.querySelector('.time-picker-popover')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('should close first instance when a second instance opens', () => {
    const fixture2 = TestBed.createComponent(TimePickerFieldComponent);
    const component2 = fixture2.componentInstance;

    fixture.detectChanges();
    fixture2.detectChanges();

    component.open();
    expect(component.isOpen()).toBe(true);

    component2.open();
    fixture.detectChanges();
    fixture2.detectChanges();

    expect(component.isOpen()).toBe(false);
    expect(component2.isOpen()).toBe(true);

    component2.close();
    fixture2.destroy();
  });

  it('should sanitize, clamp and emit values when typing directly into inputs', () => {
    fixture.detectChanges();
    let emittedHour = '';
    let emittedMinute = '';
    component.hourChange.subscribe(h => (emittedHour = h));
    component.minuteChange.subscribe(m => (emittedMinute = m));

    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    expect(inputs.length).toBe(2);

    inputs[0].value = '2a5';
    inputs[0].dispatchEvent(new Event('input'));
    expect(emittedHour).toBe('23');
    expect(inputs[0].value).toBe('23');

    inputs[1].value = '99';
    inputs[1].dispatchEvent(new Event('input'));
    expect(emittedMinute).toBe('59');
    expect(inputs[1].value).toBe('59');
  });

  it('should step values with ArrowUp/ArrowDown and close panel on Enter', () => {
    component.hour = '23';
    component.minute = '00';
    fixture.detectChanges();

    let emittedHour = '';
    let emittedMinute = '';
    component.hourChange.subscribe(h => (emittedHour = h));
    component.minuteChange.subscribe(m => (emittedMinute = m));

    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    component.open();

    inputs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }));
    expect(emittedHour).toBe('00');

    inputs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    expect(emittedMinute).toBe('59');

    inputs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(component.isOpen()).toBe(false);
  });

  it('should keep panel closed when focusing inputs and open on toggle or Alt+ArrowDown', () => {
    fixture.detectChanges();
    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');

    inputs[0].dispatchEvent(new FocusEvent('focus'));
    expect(component.isOpen()).toBe(false);

    inputs[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, cancelable: true })
    );
    expect(component.isOpen()).toBe(true);
  });

  it('should not overwrite single-digit draft when parent echoes normalized value and should commit on close', () => {
    fixture.detectChanges();
    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');

    inputs[0].value = '1';
    inputs[0].dispatchEvent(new Event('input'));
    expect(component.hourDraft()).toBe('1');
    expect(component.hour).toBe('01');

    component.hour = '01';
    expect(component.hourDraft()).toBe('1');

    component.commitPendingDraft();
    expect(component.hourDraft()).toBe('01');
  });

  it('should parse pasted time strings such as 14:30 and 0945', () => {
    fixture.detectChanges();
    let emittedHour = '';
    let emittedMinute = '';
    component.hourChange.subscribe(h => (emittedHour = h));
    component.minuteChange.subscribe(m => (emittedMinute = m));

    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    const makePasteEvent = (text: string) =>
      ({
        clipboardData: { getData: () => text },
        preventDefault: () => {},
        target: inputs[0],
      }) as unknown as ClipboardEvent;

    component.onTimePaste('hour', makePasteEvent('14:30'));
    expect(emittedHour).toBe('14');
    expect(emittedMinute).toBe('30');

    component.onTimePaste('hour', makePasteEvent('0945'));
    expect(emittedHour).toBe('09');
    expect(emittedMinute).toBe('45');
  });
});
