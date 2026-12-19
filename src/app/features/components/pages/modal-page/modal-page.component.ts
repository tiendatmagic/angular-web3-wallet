import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, inject } from '@angular/core';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { ModalService } from '@core/services/modal.service';
import { DemoModalComponent } from '@features/home/components/demo-modal/demo-modal.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CodeBlockComponent } from '@shared/components/code-block/code-block.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-modal-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    CodeBlockComponent,
    TranslatePipe
  ],
  templateUrl: './modal-page.component.html'
})
export class ModalPageComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);
  private readonly modalService = inject(ModalService);
  public readonly lastModalResult = signal<{
    type: 'delete_confirm' | 'form_modal' | 'quick_confirm';
    status: 'confirmed' | 'cancelled';
    data?: any;
    timestamp: string;
  } | null>(null);

  public readonly modalStandardCodeSnippet = `const modalRef = this.modalService.deleteConfirm({
  title: 'Confirm Record Deletion',
  itemName: 'Cyber Samurai #9821',
  itemType: 'ERC-721 Token',
  itemDetails: [
    { label: 'Network', value: 'Arbitrum One', isBadge: true },
    { label: 'Tx Hash', value: '0x71C7...9821', isMono: true }
  ],
  requireConfirmationText: true,
  confirmationKeyword: 'CYBER-SAMURAI',
  requireReason: true,
  requireCheckboxAgreement: true
});

modalRef.afterClosed$.subscribe(result => {
  if (result?.confirmed) {
    console.log('Successfully deleted with reason:', result.reason);
  }
});`;

  public openDeleteConfirmModal(): void {
    const ref = this.modalService.deleteConfirm({
      title: this.translationService.t('delete_modal.default_title'),
      subtitle: this.translationService.t('delete_modal.default_subtitle'),
      itemName: this.translationService.t('delete_modal.sample_item_name'),
      itemType: this.translationService.t('delete_modal.sample_item_type'),
      itemDetails: [
        { label: this.translationService.t('delete_modal.detail_network'), value: 'Arbitrum One', isBadge: true, badgeVariant: 'primary' },
        { label: this.translationService.t('delete_modal.detail_token_id'), value: '0x71C7...9821', isMono: true },
        { label: this.translationService.t('delete_modal.detail_created_at'), value: '2026-08-15 14:20' },
        { label: this.translationService.t('delete_modal.detail_estimated_gas'), value: '0.00042 ETH ($1.25)', isMono: true }
      ],
      warningMessage: this.translationService.t('delete_modal.default_warning'),
      requireConfirmationText: true,
      confirmationKeyword: 'CYBER-SAMURAI',
      requireReason: true,
      requireCheckboxAgreement: true
    });
    ref.afterClosed$.subscribe(result => {
      if (result && result.confirmed) {
        this.lastModalResult.set({ type: 'delete_confirm', status: 'confirmed', data: result, timestamp: new Date().toLocaleTimeString() });
        this.stateService.showToast(this.translationService.t('delete_modal.toast_deleted_success'), 'success');
      } else {
        this.lastModalResult.set({ type: 'delete_confirm', status: 'cancelled', timestamp: new Date().toLocaleTimeString() });
        this.stateService.showToast(this.translationService.t('delete_modal.toast_cancelled'), 'warning');
      }
    });
  }

  public openDemoModal(): void {
    const ref = this.modalService.open(DemoModalComponent, {
      title: this.translationService.t('showcase.demo_form_components'),
      size: 'xl',
      closeOnBackdropClick: true
    });
    ref.afterClosed$.subscribe(result => {
      if (result) {
        this.lastModalResult.set({ type: 'form_modal', status: 'confirmed', data: result, timestamp: new Date().toLocaleTimeString() });
        this.stateService.showToast(
          this.translationService.t('showcase.modal_result', {
            date: result.date || this.translationService.t('showcase.not_selected'),
            select: result.select || this.translationService.t('showcase.not_selected')
          }),
          'success'
        );
      } else {
        this.lastModalResult.set({ type: 'form_modal', status: 'cancelled', timestamp: new Date().toLocaleTimeString() });
      }
    });
  }

  public openQuickConfirmModal(): void {
    const ref = this.modalService.confirm({
      title: this.translationService.t('showcase.confirm_action'),
      description: this.translationService.t('showcase.confirm_modal_desc'),
      confirmText: this.translationService.t('common.confirm'),
      cancelText: this.translationService.t('common.cancel'),
      confirmButtonClass: 'btn-danger'
    });
    ref.afterClosed$.subscribe(confirmed => {
      if (confirmed) {
        this.lastModalResult.set({ type: 'quick_confirm', status: 'confirmed', timestamp: new Date().toLocaleTimeString() });
        this.stateService.showToast(this.translationService.t('common.confirmed'), 'success');
      } else {
        this.lastModalResult.set({ type: 'quick_confirm', status: 'cancelled', timestamp: new Date().toLocaleTimeString() });
      }
    });
  }
}
