import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { ProgressSegment } from '@shared/components/progress/progress.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { ProgressComponent } from '@shared/components/progress/progress.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-progress-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    CustomSliderComponent,
    ProgressComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './progress-page.component.html'
})
export class ProgressPageComponent {
  private readonly translationService = inject(TranslationService);
  public readonly demoProgressValue = signal<number>(68);
  public readonly demoProgressSegments = computed<ProgressSegment[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 40, color: 'bg-purple-500', label: this.translationService.t('showcase.dapps_data') },
      { value: 25, color: 'bg-emerald-500', label: this.translationService.t('showcase.tokens_segment') },
      { value: 15, color: 'bg-amber-500', label: this.translationService.t('showcase.nfts_segment') },
      { value: 20, color: 'bg-slate-300 dark:bg-slate-700', label: this.translationService.t('showcase.free_space') }
    ];
  });

  public adjustProgress(delta: number): void {
    this.demoProgressValue.update(v => Math.min(100, Math.max(0, v + delta)));
  }
}
