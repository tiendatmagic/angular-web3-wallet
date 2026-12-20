import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { RatingComponent } from '@shared/components/rating/rating.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';

@Component({
  selector: 'app-rating-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    RatingComponent,
    FormFieldComponent,
    CardComponent,
    CustomSwitchComponent,
    TranslatePipe,
  ],
  templateUrl: './rating-page.component.html',
})
export class RatingPageComponent {
  private readonly translationService = inject(TranslationService);

  public readonly scoreHalf = signal<number>(3.5);
  public readonly scorePrimary = signal<number>(4);
  public readonly scoreDanger = signal<number>(3);
  public readonly scoreSize = signal<number>(4);
  public readonly showHoverHint = signal<boolean>(false);

  public readonly ratingLabels = computed<readonly string[]>(() => {
    this.translationService.currentLang();
    return [
      this.translationService.t('cards.rating.label_1'),
      this.translationService.t('cards.rating.label_2'),
      this.translationService.t('cards.rating.label_3'),
      this.translationService.t('cards.rating.label_4'),
      this.translationService.t('cards.rating.label_5'),
    ];
  });
}
