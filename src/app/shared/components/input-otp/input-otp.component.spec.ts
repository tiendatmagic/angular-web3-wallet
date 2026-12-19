import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { InputOtpComponent } from './input-otp.component';

describe('InputOtpComponent', () => {
  let component: InputOtpComponent;
  let fixture: ComponentFixture<InputOtpComponent>;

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

  it('should apply staggered paste cascade delays when pasting multiple characters', () => {
    const pasteEvent = {
      preventDefault: vi.fn(),
      clipboardData: {
        getData: () => '1234'
      }
    } as unknown as ClipboardEvent;

    component.onPaste(pasteEvent);
    fixture.detectChanges();

    expect(component.valueSignal()).toBe('1234');
    expect(component.getCharAnimationDelay(0)).toBe(0);
    expect(component.getCharAnimationDelay(1)).toBe(35);
    expect(component.getCharAnimationDelay(2)).toBe(70);
    expect(component.getCharAnimationDelay(3)).toBe(105);

    vi.advanceTimersByTime(500);
    expect(component.getCharAnimationDelay(1)).toBe(0);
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
});
