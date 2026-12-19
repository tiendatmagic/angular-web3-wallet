import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '@core/services/translation.service';
import { TabOption } from '@shared/components/tab-group/tab-group.component';
import { CodeFile } from '@shared/components/code-block/code-block.component';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { DocExampleComponent } from '@shared/components/doc-example/doc-example.component';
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
    DocExampleComponent,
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
  public demoDatePickerShowPresets = signal(true);

  public loginEmail = signal('');
  public loginPassword = signal('');
  public loginRememberMe = signal(true);
  public loginSubmitted = signal(false);
  public loginSuccess = signal(false);

  public readonly loginCodeFiles: CodeFile[] = [
    {
      name: 'login-form.html',
      language: 'html',
      code: `<form class="space-y-4 max-w-md" (ngSubmit)="onLoginSubmit()" novalidate>
  <app-form-field
    label="Email"
    [required]="true"
    hint="Use the email associated with your account."
    [error]="emailError()"
  >
    <app-custom-input
      type="email"
      name="email"
      prefixIcon="mail"
      autocomplete="email"
      placeholder="you@example.com"
      [(ngModel)]="email"
    />
  </app-form-field>

  <app-form-field label="Password" [required]="true" [error]="passwordError()">
    <button labelAction type="button" class="text-xs font-bold text-primary">
      Forgot password?
    </button>
    <app-custom-input
      type="password"
      name="password"
      prefixIcon="lock"
      autocomplete="current-password"
      placeholder="Enter your password"
      [(ngModel)]="password"
    />
  </app-form-field>

  <app-custom-checkbox label="Remember me" [(ngModel)]="rememberMe" name="rememberMe" />

  <button app-button type="submit" variant="primary" class="w-full justify-center">
    Sign in
  </button>
</form>`
    },
    {
      name: 'login-form.ts',
      language: 'typescript',
      code: `email = signal('');
password = signal('');
rememberMe = signal(true);
submitted = signal(false);

emailError = computed(() => {
  if (!this.submitted()) return '';
  if (!this.email().trim()) return 'Please enter your email.';
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(this.email())
    ? ''
    : 'Please enter a valid email address.';
});

passwordError = computed(() =>
  this.submitted() && this.password().length < 6
    ? 'Password must be at least 6 characters.'
    : ''
);

onLoginSubmit(): void {
  this.submitted.set(true);
  if (!this.emailError() && !this.passwordError()) {
    // Submit login payload
  }
}`
    }
  ];

  public readonly profileCodeFiles: CodeFile[] = [
    {
      name: 'profile-form.html',
      language: 'html',
      code: `<div class="space-y-4">
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <app-form-field label="Date of birth">
      <app-custom-date-picker
        placeholder="-- Date of birth --"
        [showPresets]="true"
        [(ngModel)]="birthday"
      />
    </app-form-field>

    <app-form-field label="Gender">
      <app-tab-group
        [options]="genderOptions()"
        [activeValue]="gender()"
        (valueChange)="gender.set($event)"
      />
    </app-form-field>
  </div>

  <app-form-field label="Web3 Wallet Address (EVM)">
    <app-custom-input placeholder="0x..." [(ngModel)]="wallet" />
  </app-form-field>
</div>`
    }
  ];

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
