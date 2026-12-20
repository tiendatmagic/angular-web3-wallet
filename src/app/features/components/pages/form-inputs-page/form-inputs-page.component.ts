import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '@core/services/translation.service';
import { TabOption } from '@shared/components/tab-group/tab-group.component';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CustomDatePickerComponent } from '@shared/components/custom-date-picker/custom-date-picker.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { CustomCheckboxComponent } from '@shared/components/custom-checkbox/custom-checkbox.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { TabGroupComponent } from '@shared/components/tab-group/tab-group.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-form-inputs-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    FormFieldComponent,
    CustomDatePickerComponent,
    CustomInputComponent,
    CustomCheckboxComponent,
    ButtonComponent,
    AlertComponent,
    TabGroupComponent,
    TranslatePipe
  ],
  templateUrl: './form-inputs-page.component.html'
})
export class FormInputsPageComponent {
  private readonly translationService = inject(TranslationService);

  public demoProfileBirthday = signal('');
  public demoProfileGender = signal('male');
  public demoProfileWallet = signal('');
  public demoDatePickerShowPresets = signal(false);

  public loginEmail = signal('');
  public loginPassword = signal('');
  public loginRememberMe = signal(true);
  public loginSubmitted = signal(false);
  public loginSuccess = signal(false);

  public readonly genderOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'male', label: this.translationService.t('cards.inputs.male') },
      { value: 'female', label: this.translationService.t('cards.inputs.female') }
    ];
  });

  public readonly emailError = computed(() => {
    this.translationService.currentLang();
    if (!this.loginSubmitted()) return '';
    const value = this.loginEmail().trim();
    if (!value) return this.translationService.t('cards.inputs.email_required_error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return this.translationService.t('cards.inputs.email_invalid_error');
    }
    return '';
  });

  public readonly passwordError = computed(() => {
    this.translationService.currentLang();
    if (!this.loginSubmitted()) return '';
    if (this.loginPassword().length < 6) {
      return this.translationService.t('cards.inputs.password_min_error');
    }
    return '';
  });

  public onLoginSubmit(): void {
    this.loginSubmitted.set(true);
    if (!this.emailError() && !this.passwordError()) {
      this.loginSuccess.set(true);
    } else {
      this.loginSuccess.set(false);
    }
  }

  public onLoginFieldChange(): void {
    if (this.loginSuccess()) {
      this.loginSuccess.set(false);
    }
  }
}
