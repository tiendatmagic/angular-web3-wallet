import { Component, ChangeDetectionStrategy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { ColorPickerComponent } from '@shared/components/color-picker/color-picker.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';

const DEFAULT_PRIMARY = '#ff00dd';
const DEFAULT_SECONDARY = '#8000ff';

@Component({
  selector: 'app-color-picker-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    ColorPickerComponent,
    FormFieldComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    IconComponent,
    TranslatePipe,
  ],
  templateUrl: './color-picker-page.component.html',
})
export class ColorPickerPageComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  public readonly primaryColor = signal<string>(DEFAULT_PRIMARY);
  public readonly secondaryColor = signal<string>(DEFAULT_SECONDARY);
  public readonly inlineColor = signal<string>('#ff00dd');
  public readonly popoverColor = signal<string>('#06b6d4');

  public onPrimaryChange(hex: string): void {
    this.primaryColor.set(hex);
    if (this.isBrowser) {
      document.documentElement.style.setProperty('--dynamic-primary', hex);
    }
  }

  public onSecondaryChange(hex: string): void {
    this.secondaryColor.set(hex);
    if (this.isBrowser) {
      document.documentElement.style.setProperty('--dynamic-secondary', hex);
    }
  }

  public resetTheme(): void {
    this.primaryColor.set(DEFAULT_PRIMARY);
    this.secondaryColor.set(DEFAULT_SECONDARY);
    if (this.isBrowser) {
      document.documentElement.style.removeProperty('--dynamic-primary');
      document.documentElement.style.removeProperty('--dynamic-secondary');
    }
    this.toastService.success(this.translationService.t('cards.color_picker.reset_toast'));
  }
}
