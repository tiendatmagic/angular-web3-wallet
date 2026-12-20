import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import {
  SpeedDialComponent,
  SpeedDialAction,
} from '@shared/components/speed-dial/speed-dial.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-speed-dial-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    SpeedDialComponent,
    CustomSwitchComponent,
    CardComponent,
    BadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './speed-dial-page.component.html',
})
export class SpeedDialPageComponent {
  private readonly translationService = inject(TranslationService);
  private readonly toastService = inject(ToastService);

  public readonly showFixed = signal<boolean>(false);
  public readonly lastAction = signal<string>('');

  public readonly actions = computed<readonly SpeedDialAction[]>(() => {
    this.translationService.currentLang();
    return [
      { id: 'send', label: this.translationService.t('cards.speed_dial.action_send'), icon: 'send', variant: 'primary' },
      { id: 'swap', label: this.translationService.t('cards.speed_dial.action_swap'), icon: 'sync', variant: 'default' },
      { id: 'scan', label: this.translationService.t('cards.speed_dial.action_scan'), icon: 'qr-code', variant: 'success' },
      { id: 'copy', label: this.translationService.t('cards.speed_dial.action_copy'), icon: 'copy', variant: 'default' },
    ];
  });

  public onAction(action: SpeedDialAction): void {
    this.lastAction.set(action.label);
    this.toastService.success(`${this.translationService.t('cards.speed_dial.clicked_toast')}: ${action.label}`);
  }
}
