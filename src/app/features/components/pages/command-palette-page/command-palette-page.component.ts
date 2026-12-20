import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import {
  CommandPaletteComponent,
  CommandItem,
} from '@shared/components/command-palette/command-palette.component';
import { CommandPaletteService } from '@shared/components/command-palette/command-palette.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { KbdComponent } from '@shared/components/kbd/kbd.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';
import { StateService } from '@core/services/state.service';

@Component({
  selector: 'app-command-palette-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CommandPaletteComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    KbdComponent,
    IconComponent,
    AlertComponent,
    TranslatePipe,
  ],
  templateUrl: './command-palette-page.component.html',
})
export class CommandPalettePageComponent {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);
  private readonly stateService = inject(StateService);
  public readonly commandPaletteService = inject(CommandPaletteService);

  public readonly demoOpen = signal<boolean>(false);
  public readonly lastExecuted = signal<string>('');

  public readonly demoCommands = computed<readonly CommandItem[]>(() => {
    this.translationService.currentLang();
    const actionsGroup = this.translationService.t('cards.command_palette.group_actions');
    const navGroup = this.translationService.t('cards.command_palette.group_navigation');

    return [
      {
        id: 'copy-address',
        title: this.translationService.t('cards.command_palette.demo_copy_addr'),
        subtitle: this.translationService.t('cards.command_palette.demo_copy_addr_sub'),
        group: actionsGroup,
        icon: 'copy',
        shortcut: ['C'],
        keywords: ['copy', 'address', 'wallet', 'sao chep'],
        action: () => this.notifyExecuted(this.translationService.t('cards.command_palette.demo_copy_addr')),
      },
      {
        id: 'create-tx',
        title: this.translationService.t('cards.command_palette.demo_create_tx'),
        subtitle: this.translationService.t('cards.command_palette.demo_create_tx_sub'),
        group: actionsGroup,
        icon: 'send',
        shortcut: ['N'],
        badge: 'Web3',
        keywords: ['send', 'tx', 'transaction', 'transfer', 'giao dich'],
        action: () => this.notifyExecuted(this.translationService.t('cards.command_palette.demo_create_tx')),
      },
      {
        id: 'switch-network',
        title: this.translationService.t('cards.command_palette.demo_switch_network'),
        subtitle: this.translationService.t('cards.command_palette.demo_switch_network_sub'),
        group: actionsGroup,
        icon: 'globe',
        keywords: ['arbitrum', 'network', 'chain', 'mang'],
        action: () => this.notifyExecuted(this.translationService.t('cards.command_palette.demo_switch_network')),
      },
      {
        id: 'toggle-theme',
        title: this.translationService.t('cards.command_palette.action_toggle_theme'),
        subtitle: this.translationService.t('cards.command_palette.action_toggle_theme_sub'),
        group: actionsGroup,
        icon: this.stateService.isDarkMode() ? 'sun' : 'moon',
        shortcut: ['T'],
        keywords: ['theme', 'dark', 'light', 'giao dien'],
        action: () => {
          this.stateService.toggleTheme();
          this.notifyExecuted(this.translationService.t('cards.command_palette.action_toggle_theme'));
        },
      },
      {
        id: 'go-timeline',
        title: this.translationService.t('cards.command_palette.demo_view_logs'),
        subtitle: this.translationService.t('cards.command_palette.demo_view_logs_sub'),
        group: navGroup,
        icon: 'route',
        shortcut: ['G', 'T'],
        keywords: ['timeline', 'history', 'logs', 'lich su'],
        action: () => this.router.navigateByUrl('/components/timeline'),
      },
      {
        id: 'go-popover',
        title: 'Popover & Popconfirm',
        subtitle: '/components/popover',
        group: navGroup,
        icon: 'message-square',
        keywords: ['popover', 'popconfirm', 'overlay'],
        action: () => this.router.navigateByUrl('/components/popover'),
      },
    ];
  });

  private notifyExecuted(label: string): void {
    this.lastExecuted.set(label);
    this.toastService.success(`${this.translationService.t('cards.command_palette.executed_toast')}: ${label}`);
  }
}
