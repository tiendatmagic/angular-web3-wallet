import { Component, ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-empty-state-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    EmptyStateComponent,
    TranslatePipe
  ],
  templateUrl: './empty-state-page.component.html'
})
export class EmptyStatePageComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);
}
