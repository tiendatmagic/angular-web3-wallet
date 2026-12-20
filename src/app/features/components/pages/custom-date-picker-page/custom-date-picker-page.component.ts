import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CustomDatePickerComponent } from '@shared/components/custom-date-picker/custom-date-picker.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-custom-date-picker-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomSwitchComponent,
    CustomDatePickerComponent,
    CustomInputComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './custom-date-picker-page.component.html'
})
export class CustomDatePickerPageComponent {
  public readonly today = CustomDatePickerComponent.todayString();
  public demoDatePickerValue = signal('2026-07-10');
  public demoDateTimePickerValue = signal('2026-07-10 09:30');
  public limitDatePicker = signal(false);
  public demoDatePickerMinDate = signal('2026-07-20');
  public demoDatePickerShowPresets = signal(false);
}
