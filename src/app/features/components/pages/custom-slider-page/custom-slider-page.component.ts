import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSliderComponent, SliderRangeValue } from '@shared/components/custom-slider/custom-slider.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-custom-slider-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomSliderComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './custom-slider-page.component.html'
})
export class CustomSliderPageComponent {
  public demoSliderVal1 = signal(6);
  public demoSliderVal2 = signal(30);
  public demoRangePrice = signal<SliderRangeValue>([20, 75]);
  public demoRangeFee = signal<SliderRangeValue>([10, 60]);
}
