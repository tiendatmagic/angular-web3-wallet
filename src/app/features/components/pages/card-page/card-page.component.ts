import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-card-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CardComponent,
    BadgeComponent,
    ButtonComponent,
    IconComponent,
    TranslatePipe
  ],
  templateUrl: './card-page.component.html'
})
export class CardPageComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);

  public readonly gridModules = [
    { icon: 'wallet', badge: 'Core', variant: 'primary' as const, index: '01' },
    { icon: 'shield-check', badge: 'Security', variant: 'success' as const, index: '02' },
    { icon: 'bolt', badge: 'Gas', variant: 'warning' as const, index: '03' }
  ];

  public onInteractiveClick(): void {
    this.toastService.success(this.translationService.t('cards.card_demo.interactive_toast'));
  }
}
