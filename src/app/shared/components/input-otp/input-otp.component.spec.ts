import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { InputOtpComponent } from './input-otp.component';

describe('InputOtpComponent', () => {
  let component: InputOtpComponent;
  let fixture: ComponentFixture<InputOtpComponent>;

  const dispatchKey = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init
    });
    input.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [InputOtpComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(InputOtpComponent);
    component = fixture.componentInstance;
    component.length = 6;
    component.groupSize = 3;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render otp-char-in animation span instead of dead animate-in classes', () => {
    component.writeValue('42');
    fixture.detectChanges();

    const charSpans: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.otp-char-in');
    expect(charSpans.length).toBe(2);
    expect(charSpans[0].textContent?.trim()).toBe('4');
    expect(charSpans[1].textContent?.trim()).toBe('2');
    expect(fixture.nativeElement.querySelector('.animate-in')).toBeNull();
  });

  it('should apply staggered paste cascade delays when pasting multiple characters and overwriting full OTP', () => {
    const pasteEvent = (text: string) =>
      ({
        preventDefault: vi.fn(),
        clipboardData: {
          getData: () => text
        }
      }) as unknown as ClipboardEvent;

    component.onPaste(pasteEvent('1234'));
    fixture.detectChanges();

    expect(component.valueSignal()).toBe('1234');
    expect(component.getCharAnimationDelay(0)).toBe(0);
    expect(component.getCharAnimationDelay(1)).toBe(35);
    expect(component.getCharAnimationDelay(2)).toBe(70);
    expect(component.getCharAnimationDelay(3)).toBe(105);

    vi.advanceTimersByTime(700);
    expect(component.getCharAnimationDelay(1)).toBe(0);

    component.onPaste(pasteEvent('654321'));
    fixture.detectChanges();
    expect(component.valueSignal()).toBe('654321');
    expect(component.getCharAnimationDelay(0)).toBe(0);
    expect(component.getCharAnimationDelay(1)).toBe(35);
  });

  it('should support partial paste starting at the focused slot', () => {
    component.writeValue('582');
    component.onSlotClick(3);
    fixture.detectChanges();

    const pasteEvent = {
      preventDefault: vi.fn(),
      clipboardData: {
        getData: () => '910'
      }
    } as unknown as ClipboardEvent;

    component.onPaste(pasteEvent);
    fixture.detectChanges();

    expect(component.valueSignal()).toBe('582910');
  });

  it('should delete exactly one digit per Backspace on non-full and full OTP values', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.focus();
    component.writeValue('582910');
    fixture.detectChanges();

    const first = dispatchKey('Backspace');
    expect(first.defaultPrevented).toBe(true);
    expect(component.valueSignal()).toBe('58291');
    expect(component.focusedIndexSignal()).toBe(5);

    const second = dispatchKey('Backspace');
    expect(second.defaultPrevented).toBe(true);
    expect(component.valueSignal()).toBe('5829');
    expect(component.focusedIndexSignal()).toBe(4);

    const third = dispatchKey('Backspace');
    expect(third.defaultPrevented).toBe(true);
    expect(component.valueSignal()).toBe('582');
    expect(component.focusedIndexSignal()).toBe(3);
  });

  it('should allow replacing a digit in the middle when OTP is already full and retrigger char animation', () => {
    component.writeValue('582910');
    component.onSlotClick(2);
    fixture.detectChanges();

    const beforeVersion = component.getCharVersion(2);
    const event = dispatchKey('7');
    expect(event.defaultPrevented).toBe(true);
    expect(component.valueSignal()).toBe('587910');
    expect(component.focusedIndexSignal()).toBe(3);
    expect(component.getCharVersion(2)).toBe(beforeVersion + 1);
  });

  it('should preserve middle slot gap across echoed writeValue and refill cleanly on type', () => {
    component.writeValue('582910');
    component.onSlotClick(2);
    fixture.detectChanges();

    dispatchKey('Backspace');
    expect(component.valueSignal()).toBe('58910');
    expect(component.focusedIndexSignal()).toBe(2);
    expect(component.hasValueAt(2)).toBe(false);

    // Simulate parent [ngModel] echoing the emitted value back.
    component.writeValue('58910');
    fixture.detectChanges();
    expect(component.hasValueAt(2)).toBe(false);
    expect(component.focusedIndexSignal()).toBe(2);

    dispatchKey('7');
    expect(component.valueSignal()).toBe('587910');
    expect(component.focusedIndexSignal()).toBe(3);
  });

  it('should handle Delete without jumping focus to the end', () => {
    component.writeValue('582910');
    component.onSlotClick(1);
    fixture.detectChanges();

    dispatchKey('Delete');
    expect(component.hasValueAt(1)).toBe(false);
    expect(component.valueSignal()).toBe('52910');
    expect(component.focusedIndexSignal()).toBe(1);
  });

  it('should ignore invalid characters in numeric mode without moving focus', () => {
    component.writeValue('5829');
    component.onSlotClick(1);
    fixture.detectChanges();

    dispatchKey('a');
    expect(component.valueSignal()).toBe('5829');
    expect(component.focusedIndexSignal()).toBe(1);
  });

  it('should navigate slots properly with ArrowLeft, ArrowRight, Home, and End', () => {
    component.writeValue('5829');
    component.onSlotClick(2);
    fixture.detectChanges();

    dispatchKey('ArrowLeft');
    expect(component.focusedIndexSignal()).toBe(1);

    dispatchKey('Home');
    expect(component.focusedIndexSignal()).toBe(0);

    dispatchKey('End');
    expect(component.focusedIndexSignal()).toBe(4);

    dispatchKey('ArrowRight');
    expect(component.focusedIndexSignal()).toBe(4);
  });

  it('should select all on Ctrl+A and replace or clear cleanly', () => {
    component.writeValue('582910');
    component.onInputFocus();
    fixture.detectChanges();

    dispatchKey('a', { ctrlKey: true });
    expect(component.isAllSelectedSignal()).toBe(true);

    dispatchKey('Backspace');
    expect(component.valueSignal()).toBe('');
    expect(component.focusedIndexSignal()).toBe(0);
    expect(component.isAllSelectedSignal()).toBe(false);

    component.writeValue('123456');
    dispatchKey('a', { ctrlKey: true });
    dispatchKey('9');
    expect(component.valueSignal()).toBe('9');
    expect(component.focusedIndexSignal()).toBe(1);
  });

  it('should support uppercase option in alphanumeric mode', () => {
    component.type = 'alphanumeric';
    component.uppercase = true;
    component.writeValue('web3');
    component.onSlotClick(4);
    fixture.detectChanges();

    dispatchKey('w');
    dispatchKey('7');
    expect(component.valueSignal()).toBe('WEB3W7');
  });

  it('should defer input processing during IME composition', () => {
    component.type = 'alphanumeric';
    component.uppercase = true;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    component.onCompositionStart();
    input.value = 'wư';
    component.onInputChange({ target: input } as unknown as Event);
    expect(component.valueSignal()).toBe('');

    component.onCompositionEnd({ data: 'ư' } as CompositionEvent);
    expect(component.valueSignal()).toBe('');
    expect(input.value).toBe('');

    component.onCompositionStart();
    component.onCompositionEnd({ data: 'ab' } as CompositionEvent);
    expect(component.valueSignal()).toBe('AB');
  });

  it('should expose accessible attributes and tab focus when enabled', () => {
    const group: HTMLElement = fixture.nativeElement.querySelector('[role="group"]');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    expect(group).toBeTruthy();
    expect(input.getAttribute('tabindex')).toBe('0');
    expect(input.getAttribute('aria-label')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBeNull();

    component.invalid = true;
    component.onInputFocus();
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(component.isSlotFocused(0)).toBe(true);
    expect(fixture.nativeElement.querySelector('.ring-rose-500\\/30')).toBeTruthy();

    component.disabled = true;
    fixture.detectChanges();
    expect(input.getAttribute('tabindex')).toBe('-1');
  });

  it('should block edits while readonly is true', () => {
    component.writeValue('123456');
    component.readonly = true;
    component.onInputFocus();
    fixture.detectChanges();

    dispatchKey('Backspace');
    dispatchKey('9');
    expect(component.valueSignal()).toBe('123456');
  });

  it('should not shake on initial invalid render, and shake on false-to-true transition', () => {
    const freshFixture = TestBed.createComponent(InputOtpComponent);
    const freshComp = freshFixture.componentInstance;
    freshComp.invalid = true;
    freshFixture.detectChanges();
    expect(freshComp.isShakingSignal()).toBe(false);

    component.invalid = true;
    fixture.detectChanges();
    expect(component.isShakingSignal()).toBe(true);

    const slotsWrapper: HTMLElement = fixture.nativeElement.querySelector('.otp-shake');
    expect(slotsWrapper).toBeTruthy();

    vi.advanceTimersByTime(450);
    fixture.detectChanges();
    expect(component.isShakingSignal()).toBe(false);
  });

  it('should trigger success wave on completing all digits and cancel when invalid becomes true', () => {
    const completedSpy = vi.fn();
    component.completed.subscribe(completedSpy);

    const pasteEvent = {
      preventDefault: vi.fn(),
      clipboardData: {
        getData: () => '123456'
      }
    } as unknown as ClipboardEvent;

    component.onPaste(pasteEvent);
    fixture.detectChanges();

    expect(completedSpy).toHaveBeenCalledWith('123456');
    expect(component.isCompletedWaveSignal()).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('.otp-success-wave').length).toBe(6);
    expect(component.getWaveAnimationDelay(1)).toBeGreaterThan(component.getWaveAnimationDelay(0));

    component.invalid = true;
    fixture.detectChanges();
    expect(component.isCompletedWaveSignal()).toBe(false);
    expect(component.isShakingSignal()).toBe(true);
  });

  it('should re-render char span with otp-char-in when toggling mask', () => {
    component.writeValue('9');
    component.mask = false;
    fixture.detectChanges();

    let span: HTMLElement = fixture.nativeElement.querySelector('.otp-char-in');
    expect(span.textContent?.trim()).toBe('9');

    component.mask = true;
    fixture.detectChanges();

    span = fixture.nativeElement.querySelector('.otp-char-in');
    expect(span.textContent?.trim()).toBe('●');
  });

  it('should not trigger shake or success wave when disabled', () => {
    component.disabled = true;
    component.invalid = true;
    fixture.detectChanges();
    expect(component.isShakingSignal()).toBe(false);

    component.triggerErrorShake();
    expect(component.isShakingSignal()).toBe(false);
  });

  it('should preserve primary and rose border classes across hover/focus and invalid transitions', () => {
    component.writeValue('12');
    component.onSlotClick(1);
    component.hoveredIndexSignal.set(1);
    fixture.detectChanges();

    const slots: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('[aria-hidden="true"] > div');
    expect(slots[1].classList.contains('border-[var(--color-primary)]')).toBe(true);

    // Move focus away while mouse stays hovered on slot 1.
    dispatchKey('ArrowRight');
    expect(component.focusedIndexSignal()).toBe(2);
    expect(slots[1].classList.contains('border-[var(--color-primary)]')).toBe(true);
    expect(slots[2].classList.contains('border-[var(--color-primary)]')).toBe(true);

    // Same transition check for invalid focused -> unfocused.
    component.invalid = true;
    component.onSlotClick(1);
    fixture.detectChanges();
    expect(slots[1].classList.contains('border-rose-500')).toBe(true);

    dispatchKey('ArrowRight');
    expect(slots[1].classList.contains('border-rose-500')).toBe(true);
    expect(slots[2].classList.contains('border-rose-500')).toBe(true);
  });
});
