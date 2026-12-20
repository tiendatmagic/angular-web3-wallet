import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-toast-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    CardComponent,
    ButtonComponent,
    IconComponent,
    FormFieldComponent,
    CustomInputComponent,
    TabGroupComponent,
    BadgeComponent,
    TranslatePipe
  ],
  templateUrl: './toast-page.component.html'
})
export class ToastPageComponent {
  public readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);

  public readonly customType = signal<'success' | 'warning' | 'error'>('success');
  public readonly customMessage = signal<string>('');
  public readonly customDuration = signal<number>(3500);

  public readonly typeOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'success', label: this.translationService.t('cards.toast_demo.btn_success'), icon: 'check-circle' },
      { value: 'warning', label: this.translationService.t('cards.toast_demo.btn_warning'), icon: 'warning' },
      { value: 'error', label: this.translationService.t('cards.toast_demo.btn_error'), icon: 'close' }
    ];
  });

  public readonly durationOptions: readonly number[] = [2000, 3500, 6000];

  public triggerPreset(type: 'success' | 'warning' | 'error'): void {
    const key =
      type === 'success'
        ? 'cards.toast_demo.msg_success'
        : type === 'warning'
          ? 'cards.toast_demo.msg_warning'
          : 'cards.toast_demo.msg_error';
    this.toastService.showToast(this.translationService.t(key), type);
  }

  public triggerStack(): void {
    this.toastService.success(this.translationService.t('cards.toast_demo.msg_success'), 4500);
    this.toastService.warning(this.translationService.t('cards.toast_demo.msg_warning'), 5500);
    this.toastService.error(this.translationService.t('cards.toast_demo.msg_error'), 6500);
  }

  public triggerCustom(): void {
    const type = this.customType();
    const fallbackKey =
      type === 'success'
        ? 'cards.toast_demo.msg_success'
        : type === 'warning'
          ? 'cards.toast_demo.msg_warning'
          : 'cards.toast_demo.msg_error';
    const message = this.customMessage().trim() || this.translationService.t(fallbackKey);
    this.toastService.showToast(message, type, this.customDuration());
  }

  public dismissAll(): void {
    for (const item of this.toastService.toasts()) {
      this.toastService.removeToast(item.id);
    }
  }
}
