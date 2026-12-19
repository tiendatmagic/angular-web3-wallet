import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { TabOption } from '@shared/components/tab-group/tab-group.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomDatePickerComponent } from '@shared/components/custom-date-picker/custom-date-picker.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { TabGroupComponent } from '@shared/components/tab-group/tab-group.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-inputs-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomDatePickerComponent,
    CustomInputComponent,
    TabGroupComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './form-inputs-page.component.html'
})
export class FormInputsPageComponent {
  private readonly translationService = inject(TranslationService);
  public demoProfileBirthday = signal('');
  public demoProfileGender = signal('male');
  public demoProfileWallet = signal('');
  public demoDatePickerShowPresets = signal(true);
  public readonly genderOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'male', label: this.translationService.t('cards.inputs.male') },
      { value: 'female', label: this.translationService.t('cards.inputs.female') }
    ];
  });
}
