import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { POPULAR_CHAINS } from '@core/utils/blockchain.utils';
import { ModalService } from '@core/services/modal.service';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { CustomSelectComponent } from '@shared/components/custom-select/custom-select.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-tx-success-modal-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    CardComponent,
    ButtonComponent,
    IconComponent,
    FormFieldComponent,
    CustomInputComponent,
    CustomSelectComponent,
    TranslatePipe
  ],
  templateUrl: './tx-success-modal-page.component.html'
})
export class TxSuccessModalPageComponent {
  private readonly modalService = inject(ModalService);

  public readonly networkOptions = POPULAR_CHAINS.map(chain => ({
    value: chain.chainId,
    label: `${chain.name} (${chain.chainId})`
  }));

  public readonly chainId = signal<string>('97');
  public readonly amount = signal<string>('1.25');
  public readonly symbol = signal<string>('tBNB');
  public readonly toAddress = signal<string>('0x7a52B2d4E9c2A9b8C51F14D2E6f3D821a7A02222');
  public readonly txHash = signal<string>(
    '0x9c8b4f7a2d1e6c3b5a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b'
  );
  public readonly customTitle = signal<string>('');

  public onNetworkChange(chainId: string): void {
    this.chainId.set(chainId);
    const defaultSymbols: Record<string, string> = {
      '1': 'ETH',
      '56': 'BNB',
      '97': 'tBNB',
      '42161': 'ETH',
      '421614': 'ETH',
      '43114': 'AVAX',
      '43113': 'AVAX'
    };
    if (defaultSymbols[chainId]) {
      this.symbol.set(defaultSymbols[chainId]);
    }
  }

  public openModal(): void {
    const selectedChain = POPULAR_CHAINS.find(c => c.chainId === this.chainId());
    this.modalService.showTransactionSuccess({
      txHash: this.txHash().trim() || '0x0000000000000000000000000000000000000000000000000000000000000000',
      amount: this.amount().trim(),
      symbol: this.symbol().trim() || 'ETH',
      toAddress: this.toAddress().trim() || null,
      chainId: this.chainId(),
      networkName: selectedChain?.name,
      title: this.customTitle().trim() || undefined
    });
  }

  public applySample(preset: 'bsc' | 'eth' | 'arb'): void {
    if (preset === 'bsc') {
      this.chainId.set('97');
      this.amount.set('1.25');
      this.symbol.set('tBNB');
    } else if (preset === 'eth') {
      this.chainId.set('1');
      this.amount.set('0.42');
      this.symbol.set('ETH');
    } else {
      this.chainId.set('42161');
      this.amount.set('250');
      this.symbol.set('ARB');
    }
    this.openModal();
  }
}
