import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { TabGroupSize, TabOption } from '@shared/components/tab-group/tab-group.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { TabGroupComponent } from '@shared/components/tab-group/tab-group.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-tab-group-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    TabGroupComponent,
    TranslatePipe
  ],
  templateUrl: './tab-group-page.component.html'
})
export class TabGroupPageComponent {
  private readonly translationService = inject(TranslationService);
  public demoTabSize = signal<TabGroupSize>('md');
  public readonly demoTabSizeOptions: TabOption[] = [
    { value: 'sm', label: 'SM' },
    { value: 'md', label: 'MD' },
    { value: 'lg', label: 'LG' }
  ];
  public demoTabValue = signal('wallet');
  public readonly demoTabOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'wallet', label: this.translationService.t('cards.selects.opt_wallet'), icon: 'wallet', badge: 3 },
      { value: 'history', label: this.translationService.t('cards.selects.opt_history'), icon: 'link-chain' },
      { value: 'settings', label: this.translationService.t('cards.selects.opt_settings'), icon: 'settings' }
    ];
  });
}
