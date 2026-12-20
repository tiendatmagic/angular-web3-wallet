import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { TooltipDirective } from '@shared/components/tooltip/tooltip.directive';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-tooltip-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    CardComponent,
    ButtonComponent,
    BadgeComponent,
    IconComponent,
    FormFieldComponent,
    CustomInputComponent,
    TooltipDirective,
    TranslatePipe
  ],
  templateUrl: './tooltip-page.component.html'
})
export class TooltipPageComponent {
  public readonly addressInput = signal<string>('');
}
