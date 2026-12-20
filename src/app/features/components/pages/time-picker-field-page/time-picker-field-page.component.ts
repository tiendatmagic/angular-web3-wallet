import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { TimePickerFieldComponent } from '@shared/components/time-picker-field/time-picker-field.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-time-picker-field-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    FormFieldComponent,
    AlertComponent,
    TimePickerFieldComponent,
    TranslatePipe
  ],
  templateUrl: './time-picker-field-page.component.html'
})
export class TimePickerFieldPageComponent {
  public readonly standardHour = signal<string>('09');
  public readonly standardMinute = signal<string>('30');

  public readonly compactHour = signal<string>('14');
  public readonly compactMinute = signal<string>('45');

  public readonly startHour = signal<string>('08');
  public readonly startMinute = signal<string>('00');
  public readonly endHour = signal<string>('17');
  public readonly endMinute = signal<string>('30');
}
