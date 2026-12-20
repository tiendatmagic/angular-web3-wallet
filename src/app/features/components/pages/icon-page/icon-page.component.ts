import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CustomSearchInputComponent } from '@shared/components/custom-search-input/custom-search-input.component';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

const ALL_ICONS: readonly string[] = [
  'alert',
  'archive',
  'arrow-down',
  'arrow-down-right',
  'arrow-left',
  'arrow-right',
  'arrow-up',
  'arrow-up-right',
  'auto',
  'avalanche',
  'avax',
  'bank',
  'blockchain',
  'bolt',
  'bolt-solid',
  'building',
  'calendar',
  'camera',
  'cart',
  'cash',
  'check',
  'check-badge',
  'checkbox',
  'check-circle',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'clock',
  'clock-pending',
  'close',
  'cloud',
  'cloud-upload',
  'code',
  'coffee',
  'copy',
  'credit-card',
  'customers',
  'dashboard',
  'debts',
  'dot',
  'dots-horizontal',
  'dots-vertical',
  'download',
  'edit',
  'ethereum',
  'external-link',
  'eye',
  'eye-off',
  'file-code',
  'file-generic',
  'file-image',
  'file-pdf',
  'file-text',
  'file-zip',
  'filter',
  'financials',
  'flag-en',
  'flag-vi',
  'gift',
  'github',
  'globe',
  'grid',
  'hamburger',
  'heart',
  'heart-solid',
  'home',
  'info',
  'inventory',
  'key',
  'keyboard',
  'layers',
  'life-buoy',
  'link-chain',
  'list',
  'list-bullet',
  'loader',
  'loading',
  'lock',
  'lock-open',
  'logo',
  'logout',
  'mail',
  'menu',
  'message-square',
  'mic',
  'mic-off',
  'minus',
  'minus-circle',
  'moon',
  'orders',
  'pen',
  'phone-off',
  'photo',
  'plus',
  'pos',
  'print',
  'progress-circle',
  'progress-semicircle',
  'qr-code',
  'question',
  'radio',
  'refresh',
  'reports',
  'route',
  'save',
  'scale',
  'search',
  'send',
  'server',
  'settings',
  'share',
  'shield',
  'shield-check',
  'sidebar',
  'slash',
  'sliders-horizontal',
  'sort',
  'sort-asc',
  'sort-chevrons',
  'sort-desc',
  'sparkles',
  'spinner',
  'staffs',
  'star',
  'store',
  'sun',
  'sync',
  'table-bar',
  'tables',
  'tabs',
  'tag',
  'tax',
  'terminal',
  'ticket',
  'toggle',
  'trash',
  'trending-down',
  'trending-up',
  'upload',
  'user',
  'user-circle',
  'user-plus',
  'volume-2',
  'wallet',
  'walletconnect',
  'warning',
  'warning-solid',
  'waveform',
  'wrap-text'
];

@Component({
  selector: 'app-icon-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    CustomSearchInputComponent,
    CustomSliderComponent,
    EmptyStateComponent,
    BadgeComponent,
    TranslatePipe
  ],
  templateUrl: './icon-page.component.html'
})
export class IconPageComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);

  public readonly searchQuery = signal<string>('');
  public readonly strokeWidth = signal<number>(2);
  public readonly totalIcons = ALL_ICONS.length;

  public readonly filteredIcons = computed<readonly string[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return ALL_ICONS;
    return ALL_ICONS.filter(name => name.includes(q));
  });

  public copyIcon(name: string): void {
    const snippet = `<app-icon name="${name}" class="w-5 h-5" />`;
    const notifyCopied = () => {
      const label = this.translationService.t('cards.icon_demo.copied_toast');
      this.toastService.success(`${label}: ${snippet}`);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(snippet).then(notifyCopied, () => {
        this.fallbackCopy(snippet);
        notifyCopied();
      });
      return;
    }
    this.fallbackCopy(snippet);
    notifyCopied();
  }

  private fallbackCopy(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}
