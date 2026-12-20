import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PopoverComponent, PopoverPlacement } from './popover.component';
import { IconComponent } from '../icon/icon.component';
import { ButtonComponent } from '../button/button.component';
import { TranslationService } from '@core/services/translation.service';

export type PopconfirmVariant = 'danger' | 'warning' | 'primary';

@Component({
  selector: 'app-popconfirm',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, PopoverComponent, IconComponent, ButtonComponent],
  templateUrl: './popconfirm.component.html',
  host: {
    class: 'inline-block align-middle',
  },
})
export class PopconfirmComponent {
  private readonly translationService = inject(TranslationService);

  @ViewChild('popover') popover?: PopoverComponent;

  @Input() title = '';
  @Input() description = '';
  @Input() confirmText = '';
  @Input() cancelText = '';
  @Input() variant: PopconfirmVariant = 'warning';
  @Input() icon = '';
  @Input() placement: PopoverPlacement = 'top';
  @Input() disabled = false;
  @Input() loading = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  public get effectiveTitle(): string {
    return this.title || this.translationService.t('cards.popover.confirm_default_title');
  }

  public get effectiveConfirmText(): string {
    return this.confirmText || this.translationService.t('common.confirm');
  }

  public get effectiveCancelText(): string {
    return this.cancelText || this.translationService.t('common.cancel');
  }

  public get effectiveIcon(): string {
    if (this.icon) return this.icon;
    switch (this.variant) {
      case 'danger':
        return 'warning';
      case 'primary':
        return 'info';
      case 'warning':
      default:
        return 'warning';
    }
  }

  public get iconContainerClass(): string {
    switch (this.variant) {
      case 'danger':
        return 'bg-rose-500/12 text-rose-500 dark:text-rose-400';
      case 'primary':
        return 'bg-[var(--color-primary)]/12 text-[var(--color-primary)] dark:text-[var(--color-secondary)]';
      case 'warning':
      default:
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
    }
  }

  public get confirmButtonVariant(): 'danger' | 'primary' {
    return this.variant === 'danger' ? 'danger' : 'primary';
  }

  public onCancel(): void {
    this.cancelled.emit();
    this.popover?.closePopover(true);
  }

  public onConfirm(): void {
    if (this.loading) return;
    this.confirmed.emit();
    this.popover?.closePopover(true);
  }
}
