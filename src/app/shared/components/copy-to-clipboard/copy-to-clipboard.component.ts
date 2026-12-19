import { Component, Input, inject, signal, DestroyRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { ToastService } from '../../../core/services/toast.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-copy-to-clipboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './copy-to-clipboard.component.html',
  host: { 'class': 'inline-block' },
})
export class CopyToClipboardComponent {
  private toastService = inject(ToastService);
  private translationService = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.resetTimer) {
        clearTimeout(this.resetTimer);
      }
    });
  }

  @Input() textToCopy: string = '';
  @Input() label?: string;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() showToast: boolean = true;
  @Input() successMessage?: string;

  public readonly copiedSignal = signal<boolean>(false);

  get copied(): boolean {
    return this.copiedSignal();
  }
  set copied(val: boolean) {
    this.copiedSignal.set(val);
  }

  async copy(): Promise<void> {
    if (!this.textToCopy) return;

    try {
      await navigator.clipboard.writeText(this.textToCopy);
      this.copiedSignal.set(true);

      if (this.showToast) {
        const msg = this.successMessage || this.translationService.t('common.copied_to_clipboard');
        this.toastService.success(msg);
      }

      if (this.resetTimer) {
        clearTimeout(this.resetTimer);
      }
      this.resetTimer = setTimeout(() => {
        this.copiedSignal.set(false);
        this.resetTimer = null;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }
}

