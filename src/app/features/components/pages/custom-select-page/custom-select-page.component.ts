import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSelectComponent } from '@shared/components/custom-select/custom-select.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-custom-select-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomSelectComponent,
    TranslatePipe
  ],
  templateUrl: './custom-select-page.component.html'
})
export class CustomSelectPageComponent {
  private readonly translationService = inject(TranslationService);
  public demoSelectValue = signal<string | null>(null);
  public demoSelectTenChainsValue = signal<string | null>(null);
  public readonly demoChainOptions = [
    { value: '1', label: 'Ethereum Mainnet' },
    { value: '42161', label: 'Arbitrum One' },
    { value: '56', label: 'BNB Smart Chain' },
    { value: '421614', label: 'Arbitrum Sepolia' },
    { value: '97', label: 'BSC Testnet' }
  ];
  public readonly demoTenChainOptions = [
    { value: '1', label: 'Ethereum Mainnet' },
    { value: '42161', label: 'Arbitrum One' },
    { value: '56', label: 'BNB Smart Chain' },
    { value: '137', label: 'Polygon PoS' },
    { value: '10', label: 'Optimism' },
    { value: '8453', label: 'Base' },
    { value: '43114', label: 'Avalanche C-Chain' },
    { value: '59144', label: 'Linea' },
    { value: '534352', label: 'Scroll' },
    { value: '250', label: 'Fantom Opera' }
  ];
  public demoMultiSelectValue = signal<string[]>(['mushroom', 'onion']);
  public readonly demoMultiSelectOptions = computed(() => {
    this.translationService.currentLang();
    return [
      { id: 'cheese', name: this.translationService.t('showcase.toppings_cheese') },
      { id: 'mushroom', name: this.translationService.t('showcase.toppings_mushroom') },
      { id: 'onion', name: this.translationService.t('showcase.toppings_onion') },
      { id: 'pepperoni', name: this.translationService.t('showcase.toppings_pepperoni') },
      { id: 'sausage', name: this.translationService.t('showcase.toppings_sausage') },
      { id: 'tomato', name: this.translationService.t('showcase.toppings_tomato') }
    ];
  });
}
