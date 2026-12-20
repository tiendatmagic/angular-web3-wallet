import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { ChipInputComponent, ChipSuggestion } from '@shared/components/chip-input/chip-input.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CardComponent } from '@shared/components/card/card.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';

@Component({
  selector: 'app-chip-input-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    ChipInputComponent,
    FormFieldComponent,
    CardComponent,
    TranslatePipe,
  ],
  templateUrl: './chip-input-page.component.html',
})
export class ChipInputPageComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);

  public readonly tags = signal<string[]>(['Angular', 'Web3', 'Tailwind']);
  public readonly emails = signal<string[]>(['dev@example.com']);
  public readonly networks = signal<string[]>(['Ethereum', 'Arbitrum']);
  public readonly watchlist = signal<string[]>(['ETH', 'ARB']);
  public readonly emailError = signal<string>('');

  public readonly tokenSuggestions: readonly ChipSuggestion[] = [
    { value: 'ETH', label: 'Ethereum (ETH)', subtitle: 'Ethereum Mainnet', icon: 'ethereum', badge: 'Native' },
    { value: 'ARB', label: 'Arbitrum (ARB)', subtitle: 'Arbitrum One L2', icon: 'layers', badge: 'L2' },
    { value: 'AVAX', label: 'Avalanche (AVAX)', subtitle: 'C-Chain Network', icon: 'avalanche' },
    { value: 'USDC', label: 'USD Coin (USDC)', subtitle: 'Stablecoin ERC-20', icon: 'credit-card' },
    { value: 'WBTC', label: 'Wrapped Bitcoin (WBTC)', subtitle: 'ERC-20 Bridged', icon: 'shield' },
    { value: 'BNB', label: 'BNB Chain (BNB)', subtitle: 'BSC Mainnet / Testnet', icon: 'bolt', badge: 'Gas' },
  ];

  public readonly isValidEmail = (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  public onEmailRejected(value: string): void {
    this.emailError.set(`${this.translationService.t('cards.chip_input.email_error')}: ${value}`);
    this.toastService.warning(`${this.translationService.t('cards.chip_input.rejected_toast')}: ${value}`);
  }

  public onEmailAdded(): void {
    this.emailError.set('');
  }

  public onLimitRejected(value: string): void {
    this.toastService.warning(`${this.translationService.t('cards.chip_input.rejected_toast')}: ${value}`);
  }
}
