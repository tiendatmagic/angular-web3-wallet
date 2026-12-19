import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { StepItem } from '@shared/components/stepper/stepper.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-stepper-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    StepperComponent,
    TranslatePipe
  ],
  templateUrl: './stepper-page.component.html'
})
export class StepperPageComponent {
  private readonly translationService = inject(TranslationService);
  public readonly Math = Math;
  public readonly demoStepperActive = signal<number>(1);
  public readonly demoStepperSteps = computed<StepItem[]>(() => {
    this.translationService.currentLang();
    return [
      { label: this.translationService.t('showcase.step_approve'), subtitle: this.translationService.t('showcase.step_approve_description'), icon: 'key' },
      { label: this.translationService.t('showcase.step_deposit'), subtitle: this.translationService.t('showcase.step_deposit_description'), icon: 'wallet' },
      { label: this.translationService.t('showcase.step_mint'), subtitle: this.translationService.t('showcase.step_mint_description'), icon: 'sparkles' },
      { label: this.translationService.t('showcase.step_complete'), subtitle: this.translationService.t('showcase.step_complete_description') }
    ];
  });
}
