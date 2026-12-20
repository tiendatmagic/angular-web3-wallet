import { Component, ChangeDetectionStrategy, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import {
  AutocompleteComponent,
  AutocompleteOption,
} from '@shared/components/autocomplete/autocomplete.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

const MOCK_DIRECTORY: readonly AutocompleteOption[] = [
  { value: 'vitalik.eth', label: 'vitalik.eth', subtitle: '0xd8dA...6045', meta: 'ENS', icon: 'user', badge: 'Verified' },
  { value: 'ethereum.eth', label: 'ethereum.eth', subtitle: '0xde0B...694b', meta: 'DAO', icon: 'ethereum' },
  { value: '0x7a524895AecD597FC5946aDD0Ad5F5B2B1122222', label: 'Treasury Multisig', subtitle: '0x71C7...976F', meta: 'Safe', icon: 'shield-check', badge: '3/5' },
  { value: '0x4200000000000000000000000000000000000006', label: 'Wrapped ETH (OP)', subtitle: '0x4200...0006', meta: 'Contract', icon: 'code' },
];

@Component({
  selector: 'app-autocomplete-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    AutocompleteComponent,
    FormFieldComponent,
    CardComponent,
    BadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './autocomplete-page.component.html',
})
export class AutocompletePageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private asyncTimer: ReturnType<typeof setTimeout> | null = null;

  public readonly tokenValue = signal<string>('');
  public readonly selectedToken = signal<AutocompleteOption | null>(null);

  public readonly asyncValue = signal<string>('');
  public readonly asyncLoading = signal<boolean>(false);
  public readonly asyncResults = signal<readonly AutocompleteOption[]>(MOCK_DIRECTORY);
  public readonly selectedDirectory = signal<AutocompleteOption | null>(null);

  public readonly tokenOptions: readonly AutocompleteOption[] = [
    { value: 'ETH', label: 'Ethereum (ETH)', subtitle: 'Ethereum Mainnet', meta: '$3,420', icon: 'ethereum', badge: 'Native' },
    { value: 'ARB', label: 'Arbitrum (ARB)', subtitle: 'Arbitrum One L2', meta: '$1.18', icon: 'layers', badge: 'L2' },
    { value: 'AVAX', label: 'Avalanche (AVAX)', subtitle: 'C-Chain Network', meta: '$38.50', icon: 'avalanche' },
    { value: 'USDC', label: 'USD Coin (USDC)', subtitle: 'Stablecoin ERC-20', meta: '$1.00', icon: 'credit-card' },
    { value: 'WBTC', label: 'Wrapped Bitcoin (WBTC)', subtitle: 'ERC-20 Bridged', meta: '$96,400', icon: 'shield' },
  ];

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.asyncTimer !== null) {
        clearTimeout(this.asyncTimer);
      }
    });
  }

  public onAsyncSearch(query: string): void {
    if (this.asyncTimer !== null) {
      clearTimeout(this.asyncTimer);
    }
    this.asyncLoading.set(true);

    this.asyncTimer = setTimeout(() => {
      const q = query.trim().toLowerCase();
      const filtered = q
        ? MOCK_DIRECTORY.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.subtitle?.toLowerCase().includes(q) ||
            String(item.value).toLowerCase().includes(q)
        )
        : MOCK_DIRECTORY;
      this.asyncResults.set(filtered);
      this.asyncLoading.set(false);
    }, 450);
  }
}
