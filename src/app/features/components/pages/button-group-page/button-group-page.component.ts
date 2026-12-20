import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import {
  ButtonGroupComponent,
  ButtonGroupOption,
} from '@shared/components/button-group/button-group.component';
import { SplitButtonComponent } from '@shared/components/button-group/split-button.component';
import { DropdownMenuItem } from '@shared/components/dropdown-menu/dropdown-menu.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-button-group-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    ButtonGroupComponent,
    SplitButtonComponent,
    ButtonComponent,
    CardComponent,
    IconComponent,
    BadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './button-group-page.component.html',
})
export class ButtonGroupPageComponent {
  private readonly translationService = inject(TranslationService);
  private readonly toastService = inject(ToastService);

  public readonly timeframe = signal<string>('1W');
  public readonly formats = signal<string[]>(['grid']);
  public readonly lastAction = signal<string>('');

  public readonly timeframeOptions: readonly ButtonGroupOption<string>[] = [
    { value: '1D', label: '1D' },
    { value: '1W', label: '1W' },
    { value: '1M', label: '1M' },
    { value: '1Y', label: '1Y' },
  ];

  public readonly formatOptions = computed<readonly ButtonGroupOption<string>[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'grid', label: this.translationService.t('cards.button_group.format_grid'), icon: 'grid' },
      { value: 'list', label: this.translationService.t('cards.button_group.format_list'), icon: 'list' },
      { value: 'code', label: 'JSON', icon: 'code' },
    ];
  });

  public readonly sendMenuItems = computed<DropdownMenuItem[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'send-fast',
        label: this.translationService.t('cards.button_group.action_send_fast'),
        icon: 'bolt',
      },
      {
        id: 'schedule',
        label: this.translationService.t('cards.button_group.action_schedule'),
        icon: 'clock',
      },
      { type: 'separator' },
      {
        id: 'simulate',
        label: this.translationService.t('cards.button_group.action_simulate'),
        icon: 'shield-check',
      },
    ];
  });

  public readonly exportMenuItems = computed<DropdownMenuItem[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'csv',
        label: this.translationService.t('cards.button_group.action_export_csv'),
        icon: 'file-text',
      },
      {
        id: 'json',
        label: this.translationService.t('cards.button_group.action_export_json'),
        icon: 'file-code',
      },
      {
        id: 'pdf',
        label: this.translationService.t('cards.button_group.action_export_pdf'),
        icon: 'file-pdf',
      },
    ];
  });

  public triggerActionKey(key: string): void {
    this.triggerAction(this.translationService.t(key));
  }

  public triggerAction(label: string): void {
    this.lastAction.set(label);
    this.toastService.success(`${this.translationService.t('cards.button_group.clicked_toast')}: ${label}`);
  }

  public onTimeframeChange(val: string | string[]): void {
    if (typeof val === 'string') {
      this.timeframe.set(val);
    }
  }

  public onFormatsChange(val: string | string[]): void {
    if (Array.isArray(val)) {
      this.formats.set(val);
    }
  }
}
