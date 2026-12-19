import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@shared/components/icon/icon.component';

const MODAL_EXIT_DURATION_MS = 150;

@Component({
  selector: 'app-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
  templateUrl: './modal.component.html'
})
export class ModalComponent {
  @Input() set isOpen(val: boolean) {
    const next = Boolean(val);
    if (next === this._isOpen) return;
    this._isOpen = next;

    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }

    if (next) {
      this.isVisibleSignal.set(true);
      this.isClosingSignal.set(false);
    } else if (this.isVisibleSignal()) {
      this.isClosingSignal.set(true);
      this.closeTimer = setTimeout(() => {
        this.isVisibleSignal.set(false);
        this.isClosingSignal.set(false);
        this.closeTimer = null;
      }, MODAL_EXIT_DURATION_MS);
    }
  }
  get isOpen(): boolean {
    return this._isOpen;
  }

  @Input() title = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' = 'md';

  @Output() close = new EventEmitter<void>();

  readonly isVisibleSignal = signal<boolean>(false);
  readonly isClosingSignal = signal<boolean>(false);
  private readonly destroyRef = inject(DestroyRef);
  private _isOpen = false;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeTimer) {
        clearTimeout(this.closeTimer);
      }
    });
  }

  onClose(): void {
    this.close.emit();
  }

  getSizeClass(): string {
    switch (this.size) {
      case 'sm': return 'max-w-sm';
      case 'lg': return 'max-w-lg';
      case 'xl': return 'max-w-xl';
      case '2xl': return 'max-w-2xl';
      case '3xl': return 'max-w-3xl';
      case '4xl': return 'max-w-4xl';
      case '5xl': return 'max-w-5xl';
      case 'md':
      default: return 'max-w-md';
    }
  }
}
