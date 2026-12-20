import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: `
    <button
      id="target"
      type="button"
      appTooltip="Helpful tooltip"
      tooltipPlacement="top"
      tooltipIcon="info"
    >
      Hover me
    </button>
    <button
      id="custom"
      type="button"
      [appTooltip]="dynamicText()"
      tooltipPlacement="right"
      [tooltipDelay]="60"
      [tooltipDisabled]="disabled()"
    >
      Quick
    </button>
  `,
})
class TooltipHostComponent {
  disabled = signal(false);
  dynamicText = signal('Quick tooltip');
}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHostComponent>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [TooltipHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('#target') as HTMLButtonElement;
  });

  afterEach(() => {
    fixture.destroy();
    document.querySelectorAll('[data-placement]').forEach((el) => el.remove());
    vi.useRealTimers();
  });

  it('delays hover open and renders tooltip with icon', () => {
    button.dispatchEvent(new MouseEvent('mouseenter'));
    expect(document.body.textContent).not.toContain('Helpful tooltip');

    vi.advanceTimersByTime(250);
    const tip = document.querySelector('[data-placement]') as HTMLElement | null;
    expect(tip).not.toBeNull();
    expect(tip?.textContent).toContain('Helpful tooltip');
    expect(tip?.querySelector('app-icon')).not.toBeNull();
  });

  it('opens immediately on focusin and flips placement when near top edge', () => {
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 24,
      left: 100,
      right: 180,
      width: 80,
      height: 24,
      x: 100,
      y: 0,
      toJSON: () => ({}),
    });

    button.dispatchEvent(new FocusEvent('focusin'));
    const tip = document.querySelector('[data-placement]') as HTMLElement | null;
    expect(tip).not.toBeNull();
    expect(tip?.dataset['placement']).toBe('bottom');
    expect(tip?.classList.contains('z-[95]')).toBe(true);
  });

  it('removes tooltip DOM after exit delay on mouseleave', () => {
    button.dispatchEvent(new FocusEvent('focusin'));
    expect(document.querySelector('[data-placement]')).not.toBeNull();

    button.dispatchEvent(new MouseEvent('mouseleave'));
    expect(document.querySelector('[data-placement]')?.classList.contains('opacity-0')).toBe(true);

    vi.advanceTimersByTime(100);
    expect(document.querySelector('[data-placement]')).toBeNull();
  });

  it('respects custom tooltipDelay, tooltipDisabled, and dismisses on click', () => {
    const customBtn = fixture.nativeElement.querySelector('#custom') as HTMLButtonElement;
    customBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(60);
    expect(document.querySelector('[data-placement]')?.textContent).toContain('Quick tooltip');

    customBtn.dispatchEvent(new MouseEvent('click'));
    expect(document.querySelector('[data-placement]')).toBeNull();

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    customBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(250);
    expect(document.querySelector('[data-placement]')).toBeNull();
  });

  it('opens when text arrives after mouseenter and updates text live while open', () => {
    const customBtn = fixture.nativeElement.querySelector('#custom') as HTMLButtonElement;
    fixture.componentInstance.dynamicText.set('');
    fixture.detectChanges();

    customBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(60);
    expect(document.querySelector('[data-placement]')).toBeNull();

    fixture.componentInstance.dynamicText.set('3.5 → 4');
    fixture.detectChanges();
    vi.advanceTimersByTime(60);
    const tip = document.querySelector('[data-placement]') as HTMLElement | null;
    expect(tip?.textContent).toContain('3.5 → 4');

    fixture.componentInstance.dynamicText.set('3.5 → 4.5');
    fixture.detectChanges();
    expect(tip?.textContent).toContain('3.5 → 4.5');
  });
});
