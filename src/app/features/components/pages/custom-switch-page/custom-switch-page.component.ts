import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { StateService } from '@core/services/state.service';

@Component({
  selector: 'app-custom-switch-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomSwitchComponent,
    TranslatePipe
  ],
  templateUrl: './custom-switch-page.component.html'
})
export class CustomSwitchPageComponent {  public stateService = inject(StateService);

  public demoSwitchChecked = signal(true);
  public demoSwitchFull = signal(false);
}
