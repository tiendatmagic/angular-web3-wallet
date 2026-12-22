import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ToastComponent } from './toast.component';
import { ToastService } from '@core/services/toast.service';

describe('ToastComponent & ToastService', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let toastService: ToastService;

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [ToastComponent]
    }).compileComponents();

    toastService = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render toast with enter animation and hover-pause progress bar', () => {
    toastService.success('Saved', 3000);
    fixture.detectChanges();

    const toastEl: HTMLElement = fixture.nativeElement.querySelector('.toast-animate');
    expect(toastEl).toBeTruthy();
    expect(toastEl.classList.contains('glass-popover')).toBe(true);
    expect(toastEl.textContent).toContain('Saved');

    const progressEl: HTMLElement = toastEl.querySelector('.origin-left')!;
    expect(progressEl).toBeTruthy();
    expect(progressEl.classList.contains('group-hover:[animation-play-state:paused]')).toBe(true);
  });

  it('should pause and resume auto-dismiss timer on mouseenter and mouseleave', () => {
    toastService.warning('Check gas', 2000);
    fixture.detectChanges();

    const toastEl: HTMLElement = fixture.nativeElement.querySelector('.toast-animate');
    vi.advanceTimersByTime(1000);

    toastEl.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    expect(toastService.toasts().length).toBe(1);
    expect(toastService.toasts()[0].closing).toBe(false);

    toastEl.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(toastService.toasts()[0].closing).toBe(true);

    vi.advanceTimersByTime(180);
    fixture.detectChanges();
    expect(toastService.toasts().length).toBe(0);
  });

  it('should play exit animation before removing toast from DOM', () => {
    toastService.error('Failed', 4000);
    fixture.detectChanges();

    const toastId = toastService.toasts()[0].id;
    toastService.removeToast(toastId);
    fixture.detectChanges();

    expect(toastService.toasts()[0].closing).toBe(true);
    const exitingEl: HTMLElement = fixture.nativeElement.querySelector('.toast-animate-out');
    expect(exitingEl).toBeTruthy();

    vi.advanceTimersByTime(180);
    fixture.detectChanges();
    expect(toastService.toasts().length).toBe(0);
    expect(fixture.nativeElement.querySelector('.toast-animate-out')).toBeNull();
  });
});
