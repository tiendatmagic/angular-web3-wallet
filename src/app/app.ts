import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import {
  CommandPaletteComponent,
  CommandItem,
} from '@shared/components/command-palette/command-palette.component';
import { SidebarComponent } from '@shared/layout/sidebar/sidebar.component';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { COMPONENT_CATALOG } from '@core/config/component-catalog.config';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    HeaderComponent,
    SidebarComponent,
    ToastComponent,
    ModalComponent,
    IconComponent,
    ButtonComponent,
    CommandPaletteComponent,
    TranslatePipe
  ],
  templateUrl: './app.html',
  host: { class: 'block' }
})
export class App {
  public stateService = inject(StateService);
  private readonly router = inject(Router);
  private readonly translationService = inject(TranslationService);

  public readonly globalCommands = computed<readonly CommandItem[]>(() => {
    this.translationService.currentLang();
    const navGroup = this.translationService.t('cards.command_palette.group_navigation');
    const actionGroup = this.translationService.t('cards.command_palette.group_actions');
    const componentGroup = this.translationService.t('cards.command_palette.group_components');

    const navCommands: CommandItem[] = [
      {
        id: 'nav-home',
        title: this.translationService.t('nav.home'),
        subtitle: '/home',
        group: navGroup,
        icon: 'home',
        shortcut: ['G', 'H'],
        keywords: ['home', 'catalog', 'trang chu'],
        action: () => this.router.navigateByUrl('/home'),
      },
      {
        id: 'nav-about',
        title: this.translationService.t('nav.about'),
        subtitle: '/about',
        group: navGroup,
        icon: 'info',
        keywords: ['about', 'gioi thieu'],
        action: () => this.router.navigateByUrl('/about'),
      },
      {
        id: 'nav-contact',
        title: this.translationService.t('nav.contact'),
        subtitle: '/contact',
        group: navGroup,
        icon: 'send',
        keywords: ['contact', 'lien he'],
        action: () => this.router.navigateByUrl('/contact'),
      },
    ];

    const quickActions: CommandItem[] = [
      {
        id: 'action-theme',
        title: this.translationService.t('cards.command_palette.action_toggle_theme'),
        subtitle: this.translationService.t('cards.command_palette.action_toggle_theme_sub'),
        group: actionGroup,
        icon: this.stateService.isDarkMode() ? 'sun' : 'moon',
        keywords: ['theme', 'dark', 'light', 'giao dien', 'sang', 'toi'],
        action: () => this.stateService.toggleTheme(),
      },
      {
        id: 'action-lang',
        title: this.translationService.t('cards.command_palette.action_switch_lang'),
        subtitle: this.translationService.t('cards.command_palette.action_switch_lang_sub'),
        group: actionGroup,
        icon: 'globe',
        keywords: ['language', 'vi', 'en', 'ngon ngu', 'i18n'],
        action: () => {
          const next = this.translationService.currentLang() === 'vi' ? 'en' : 'vi';
          this.translationService.setLanguage(next);
        },
      },
    ];

    if (this.stateService.isWeb3Enabled) {
      quickActions.push({
        id: 'action-wallet',
        title: this.stateService.isConnected()
          ? this.translationService.t('cards.command_palette.action_disconnect_wallet')
          : this.translationService.t('cards.command_palette.action_connect_wallet'),
        group: actionGroup,
        icon: this.stateService.isConnected() ? 'logout' : 'wallet',
        badge: 'Web3',
        keywords: ['wallet', 'connect', 'disconnect', 'metamask', 'vi'],
        action: () => {
          if (this.stateService.isConnected()) {
            this.disconnectWallet();
          } else {
            this.stateService.connectWallet();
          }
        },
      });
    }

    const componentCommands: CommandItem[] = COMPONENT_CATALOG.map((item) => ({
      id: `comp-${item.slug}`,
      title: item.title,
      subtitle: this.translationService.t(item.descKey),
      group: componentGroup,
      icon: item.icon,
      badge: this.translationService.t(`catalog.categories.${item.category}`),
      keywords: [...item.keywords, item.slug],
      action: () => this.router.navigateByUrl(item.route),
    }));

    return [...quickActions, ...navCommands, ...componentCommands];
  });

  public switchNetwork(chainId: number) {
    this.stateService.switchNetwork(chainId);
  }

  public disconnectWallet() {
    this.stateService.disconnectWallet();
  }
}
