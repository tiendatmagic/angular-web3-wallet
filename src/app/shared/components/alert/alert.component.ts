import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-alert',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './alert.component.html',
  host: { 'class': 'block w-full' },
})
export class AlertComponent {
  @Input() type: 'info' | 'success' | 'warning' | 'error' = 'info';
  @Input() variant: 'soft' | 'bordered' | 'accent' = 'soft';
  @Input() size: 'sm' | 'md' = 'md';
  @Input() title?: string;
  @Input() message: string = '';
  @Input() dismissible: boolean = true;
  @Input() iconName?: string;

  @Output() close = new EventEmitter<void>();

  isDismissed: boolean = false;
  readonly isClosingSignal = signal<boolean>(false);
  readonly isHiddenSignal = signal<boolean>(false);
  private readonly destroyRef = inject(DestroyRef);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeTimer) {
        clearTimeout(this.closeTimer);
      }
    });
  }

  get isCircledIcon(): boolean {
    return !this.iconName && (this.type === 'error' || this.type === 'success');
  }

  get defaultIcon(): string {
    if (this.iconName) return this.iconName;
    switch (this.type) {
      case 'success':
        return 'check';
      case 'warning':
        return 'warning';
      case 'error':
        return 'close';
      case 'info':
      default:
        return 'info';
    }
  }

  handleClose(): void {
    if (this.isDismissed) return;
    this.isDismissed = true;
    this.isClosingSignal.set(true);
    this.close.emit();

    if (this.closeTimer) clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => {
      this.isHiddenSignal.set(true);
      this.closeTimer = null;
    }, 220);
  }
}

