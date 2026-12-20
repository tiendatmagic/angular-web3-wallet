import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { PopoverComponent } from '@shared/components/popover/popover.component';
import { PopconfirmComponent } from '@shared/components/popover/popconfirm.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';

@Component({
  selector: 'app-popover-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    PopoverComponent,
    PopconfirmComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    IconComponent,
    TranslatePipe,
  ],
  templateUrl: './popover-page.component.html',
})
export class PopoverPageComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);

  public readonly lastAction = signal<string>('');

  public onConfirmed(label: string): void {
    const message = `${this.translationService.t('cards.popover.confirmed_toast')} (${label})`;
    this.lastAction.set(message);
    this.toastService.success(message);
  }

  public onCancelled(label: string): void {
    const message = `${this.translationService.t('cards.popover.cancelled_toast')} (${label})`;
    this.lastAction.set(message);
    this.toastService.warning(message);
  }

  public onCopyDemoAddress(): void {
    this.toastService.success(this.translationService.t('common.copied_to_clipboard'));
  }
}
