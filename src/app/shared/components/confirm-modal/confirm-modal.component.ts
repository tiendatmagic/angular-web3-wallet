import { Component, Input, Output, EventEmitter, Inject, Optional, OnInit, DestroyRef, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { MODAL_DATA, ModalRef } from '@core/services/modal-ref';
import { TranslationService } from '@core/services/translation.service';
import { DropdownService } from '@core/services/dropdown.service';

const CONFIRM_MODAL_EXIT_DURATION_MS = 150;

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, ButtonComponent, TranslatePipe],
  templateUrl: './confirm-modal.component.html',
  host: {
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class ConfirmModalComponent implements OnInit {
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
      }, CONFIRM_MODAL_EXIT_DURATION_MS);
    }
  }
  get isOpen(): boolean {
    return this._isOpen;
  }
  @Input() title = '';
  @Input() description = '';
  @Input() descriptionHtml = '';
  @Input() confirmText = '';
  @Input() cancelText = '';
  @Input() confirmButtonClass = 'btn-danger';
  @Input() isSubmitting = false;

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  private translationService = inject(TranslationService);
  private readonly dropdownService = inject(DropdownService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isVisibleSignal = signal<boolean>(false);
  readonly isClosingSignal = signal<boolean>(false);
  private _isOpen = false;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  isDynamic = false;

  constructor(
    @Optional() @Inject(MODAL_DATA) private modalData: any,
    @Optional() private modalRef: ModalRef<boolean>
  ) {
    if (this.modalRef) {
      this.isDynamic = true;
    }
    this.destroyRef.onDestroy(() => {
      if (this.closeTimer) {
        clearTimeout(this.closeTimer);
      }
    });
  }

  ngOnInit(): void {
    if (!this.title) this.title = this.translationService.t('common.confirm');
    if (!this.confirmText) this.confirmText = this.translationService.t('common.confirm');
    if (!this.cancelText) this.cancelText = this.translationService.t('common.cancel');

    if (this.isDynamic && this.modalData) {
      this.title = this.modalData.title || this.title;
      this.description = this.modalData.description || this.description;
      this.descriptionHtml = this.modalData.descriptionHtml || this.descriptionHtml;
      this.confirmText = this.modalData.confirmText || this.confirmText;
      this.cancelText = this.modalData.cancelText || this.cancelText;
      this.confirmButtonClass = this.modalData.confirmButtonClass || this.confirmButtonClass;
      this.isSubmitting = this.modalData.isSubmitting || this.isSubmitting;
    }
  }

  onEscape(event: Event): void {
    if (event.defaultPrevented || this.isDynamic || !this.isVisibleSignal() || this.isClosingSignal() || this.isSubmitting) return;
    if (this.dropdownService.activeDropdownId()) return;
    if (typeof document !== 'undefined' && document.querySelector('.time-picker-popover')) return;
    event.preventDefault();
    this.onCancel();
  }

  onConfirm(): void {
    if (this.isSubmitting) return;
    if (this.isDynamic && this.modalRef) {
      this.modalRef.close(true);
    } else {
      this.confirm.emit();
    }
  }

  onCancel(): void {
    if (this.isSubmitting) return;
    if (this.isDynamic && this.modalRef) {
      this.modalRef.close(false);
    } else {
      this.cancel.emit();
    }
  }

  get confirmVariant():
    | 'primary'
    | 'secondary'
    | 'success'
    | 'danger'
    | 'danger-light'
    | 'cancel'
    | 'info' {
    if (this.confirmButtonClass.includes('danger')) return 'danger';
    if (this.confirmButtonClass.includes('secondary')) return 'secondary';
    if (this.confirmButtonClass.includes('success')) return 'success';
    if (this.confirmButtonClass.includes('cancel')) return 'cancel';
    return 'primary';
  }
}
