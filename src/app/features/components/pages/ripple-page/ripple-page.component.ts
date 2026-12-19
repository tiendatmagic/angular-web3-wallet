import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { RippleDirective } from '@shared/components/ripple/ripple.directive';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ripple-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    CustomSwitchComponent,
    CustomInputComponent,
    RippleDirective,
    CustomSliderComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './ripple-page.component.html'
})
export class RipplePageComponent {
  public demoRippleCentered = signal(false);
  public demoRippleDisabled = signal(false);
  public demoRippleUnbounded = signal(false);
  public demoRippleColor = signal('');
  public demoRippleDuration = signal(700);
  public demoRippleOpacity = signal(0.4);
  public demoRippleCustomColor = signal('');
}
