import { Component, ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { LanguageSelectorComponent } from '@shared/components/language-selector/language-selector.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-language-selector-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    LanguageSelectorComponent,
    TranslatePipe
  ],
  templateUrl: './language-selector-page.component.html'
})
export class LanguageSelectorPageComponent {
  public translationService = inject(TranslationService);
}
