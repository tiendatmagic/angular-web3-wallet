import { Component, signal, inject, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { getExplorerTxUrl } from '@core/utils/blockchain.utils';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { CopyToClipboardComponent } from '@shared/components/copy-to-clipboard/copy-to-clipboard.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';

@Component({
  selector: 'app-web3-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    CardComponent,
    IconComponent,
    ButtonComponent,
    CustomInputComponent,
    CopyToClipboardComponent,
    AlertComponent,
    TranslatePipe,
    ComponentDocShellComponent
  ],
  templateUrl: './web3-demo.component.html'
})
export class Web3DemoComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);

  public toAddress = signal('');
  public amount = signal('');
  public txHash = signal<string | null>(null);
  public readonly currentTxExplorerUrl = computed(() => {
    const hash = this.txHash();
    if (!hash) return '';
    return getExplorerTxUrl(this.stateService.chainId(), hash);
  });
  public txLoading = signal(false);
  public txError = signal<string | null>(null);

  private defaultMessage = this.translationService.t('showcase.welcome_message');
  public messageToSign = signal(this.defaultMessage);
  private readonly syncDefaultMessage = effect(() => {
    this.translationService.currentLang();
    const translatedDefault = this.translationService.t('showcase.welcome_message');
    if (!this.messageToSign() || this.messageToSign() === this.defaultMessage) {
      this.messageToSign.set(translatedDefault);
    }
    this.defaultMessage = translatedDefault;
  });
  public signature = signal<string | null>(null);
  public signLoading = signal(false);
  public signError = signal<string | null>(null);

  public copyAddress(event: Event): void {
    event.stopPropagation();
    const address = this.stateService.address();
    if (address) {
      navigator.clipboard.writeText(address);
      this.stateService.showToast(this.translationService.t('common.copied_to_clipboard'), 'success');
    }
  }

  public onAmountChange(value: any): void {
    let str = String(value || '').replace(/,/g, '.');
    str = str.replace(/[^0-9.]/g, '');
    const parts = str.split('.');
    if (parts.length > 2) {
      str = parts[0] + '.' + parts.slice(1).join('');
    }
    this.amount.set(str);
  }

  public async sendTransaction(): Promise<void> {
    if (!this.stateService.isConnected() || !this.stateService.address()) {
      this.stateService.showToast(this.translationService.t('showcase.web3_wallet_not_connected'), 'error');
      return;
    }

    const to = String(this.toAddress() || '').trim();
    const val = String(this.amount() || '').trim().replace(/,/g, '.');

    if (!to || !val) {
      this.stateService.showToast(this.translationService.t('home.toast_enter_fields'), 'error');
      return;
    }

    this.txLoading.set(true);
    this.txHash.set(null);
    this.txError.set(null);
    this.stateService.showToast(this.translationService.t('home.toast_sending_tx'), 'warning');

    try {
      const targetChainId = Number(this.stateService.configuredChainId() || this.stateService.chainId() || 42161);

      const tx = await this.stateService.executeContractTx(
        (overrides) => this.stateService.sendNativeTransaction(to, val, targetChainId, overrides),
        {
          amount: val,
          symbol: this.stateService.chainSymbol() || 'ETH',
          toAddress: to,
          chainId: targetChainId
        }
      );

      const hash = tx?.hash || (typeof tx === 'string' ? tx : null);
      this.txHash.set(hash);
      this.toAddress.set('');
      this.amount.set('');
    } catch (err: any) {
      const errMsg = this.stateService.formatWeb3Error(err, 'tx');
      this.txError.set(errMsg);
    } finally {
      this.txLoading.set(false);
    }
  }

  public async signMessage(): Promise<void> {
    if (!this.stateService.isConnected() || !this.stateService.address()) {
      this.stateService.showToast(this.translationService.t('showcase.web3_wallet_not_connected'), 'error');
      return;
    }

    const msg = String(this.messageToSign() || '').trim();
    if (!msg) {
      this.stateService.showToast(this.translationService.t('home.toast_enter_msg'), 'error');
      return;
    }

    this.signLoading.set(true);
    this.signature.set(null);
    this.signError.set(null);
    this.stateService.showToast(this.translationService.t('home.toast_signing_msg'), 'warning');

    try {
      const sig = await this.stateService.signMessage(msg);
      this.signature.set(sig);
      this.stateService.showToast(this.translationService.t('home.toast_signed_success'), 'success');
    } catch (err: any) {
      console.error('Error signing message:', err);
      const errMsg = this.stateService.formatWeb3Error(err, 'sign');
      this.signError.set(errMsg);
      this.stateService.showToast(errMsg, 'error');
    } finally {
      this.signLoading.set(false);
    }
  }

  public copySignature(): void {
    if (this.signature()) {
      navigator.clipboard.writeText(this.signature()!);
      this.stateService.showToast(this.translationService.t('home.toast_copied_sig'), 'success');
    }
  }
}
