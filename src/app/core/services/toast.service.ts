import { Injectable, signal } from '@angular/core';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
  duration: number;
  closing?: boolean;
}

interface ToastTimerState {
  remainingMs: number;
  startedAt: number;
  paused: boolean;
  dismissTimer: ReturnType<typeof setTimeout> | null;
  exitTimer: ReturnType<typeof setTimeout> | null;
}

const TOAST_EXIT_DURATION_MS = 180;

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  public readonly toasts = signal<ToastItem[]>([]);
  private readonly timers = new Map<string, ToastTimerState>();

  public showToast(message: string, type: 'success' | 'error' | 'warning' = 'success', duration?: number) {
    const defaultDuration = type === 'success' ? 3000 : type === 'warning' ? 3500 : 4000;
    const finalDuration = duration && duration > 0 ? duration : defaultDuration;
    const id = Date.now().toString() + Math.random().toString(36).slice(2, 11);

    const newToast: ToastItem = {
      id,
      message,
      type,
      duration: finalDuration,
      closing: false
    };

    this.toasts.update(current => [...current, newToast]);

    const timerState: ToastTimerState = {
      remainingMs: finalDuration,
      startedAt: Date.now(),
      paused: false,
      dismissTimer: null,
      exitTimer: null
    };
    this.timers.set(id, timerState);
    this.scheduleDismiss(id, timerState);
  }

  public success(message: string, duration?: number) {
    this.showToast(message, 'success', duration);
  }

  public error(message: string, duration?: number) {
    this.showToast(message, 'error', duration);
  }

  public warning(message: string, duration?: number) {
    this.showToast(message, 'warning', duration);
  }

  public pauseToast(id: string): void {
    const timerState = this.timers.get(id);
    if (!timerState || timerState.paused || timerState.exitTimer) return;

    if (timerState.dismissTimer) {
      clearTimeout(timerState.dismissTimer);
      timerState.dismissTimer = null;
    }

    const elapsed = Date.now() - timerState.startedAt;
    timerState.remainingMs = Math.max(0, timerState.remainingMs - elapsed);
    timerState.paused = true;
  }

  public resumeToast(id: string): void {
    const timerState = this.timers.get(id);
    if (!timerState || !timerState.paused || timerState.exitTimer) return;

    timerState.paused = false;
    this.scheduleDismiss(id, timerState);
  }

  public removeToast(id: string): void {
    const target = this.toasts().find(t => t.id === id);
    if (!target || target.closing) return;

    const timerState = this.timers.get(id);
    if (timerState?.dismissTimer) {
      clearTimeout(timerState.dismissTimer);
      timerState.dismissTimer = null;
    }

    this.toasts.update(current =>
      current.map(t => (t.id === id ? { ...t, closing: true } : t))
    );

    const exitTimer = setTimeout(() => {
      this.toasts.update(current => current.filter(t => t.id !== id));
      this.timers.delete(id);
    }, TOAST_EXIT_DURATION_MS);

    if (timerState) {
      timerState.exitTimer = exitTimer;
    } else {
      this.timers.set(id, {
        remainingMs: 0,
        startedAt: Date.now(),
        paused: false,
        dismissTimer: null,
        exitTimer
      });
    }
  }

  private scheduleDismiss(id: string, timerState: ToastTimerState): void {
    if (timerState.dismissTimer) {
      clearTimeout(timerState.dismissTimer);
    }
    timerState.startedAt = Date.now();
    timerState.dismissTimer = setTimeout(() => {
      this.removeToast(id);
    }, timerState.remainingMs);
  }
}
