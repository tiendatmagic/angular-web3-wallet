import { Component, Type, Injector, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalRef } from '@core/services/modal-ref';
import { DropdownService } from '@core/services/dropdown.service';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-modal-wrapper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './modal-wrapper.component.html',
  host: {
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class ModalWrapperComponent {
  title = '';
  size: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' = 'md';
  closeOnBackdropClick = true;
  showHeader = true;
  childComponent!: Type<any>;
  childInjector!: Injector;
  readonly isClosingSignal = signal<boolean>(false);
  private readonly dropdownService = inject(DropdownService);

  constructor(public modalRef: ModalRef) {}

  startClosing(): void {
    this.isClosingSignal.set(true);
  }

  onEscape(event: Event): void {
    if (event.defaultPrevented || this.isClosingSignal() || !this.closeOnBackdropClick) return;
    if (this.dropdownService.activeDropdownId()) return;
    if (typeof document !== 'undefined' && document.querySelector('.time-picker-popover')) return;
    event.preventDefault();
    this.onClose();
  }

  onClose(): void {
    if (this.isClosingSignal()) return;
    this.modalRef.close();
  }

  onBackdropClick(): void {
    if (this.closeOnBackdropClick) {
      this.onClose();
    }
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
