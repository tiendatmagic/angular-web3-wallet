import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { InputOtpComponent } from '@shared/components/input-otp/input-otp.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input-otp-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    InputOtpComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './input-otp-page.component.html'
})
export class InputOtpPageComponent {
  public readonly demoOtpStandard = signal<string>('582910');
  public readonly demoOtpPin = signal<string>('1234');
  public readonly demoOtpAlpha = signal<string>('WEB3W7');
  public readonly demoOtpError = signal<string>('888');
  public readonly demoOtpDisabled = signal<string>('999111');
  public readonly demoOtpMaskToggle = signal<boolean>(false);
  public readonly demoOtpCountdown = signal<number>(45);

  public resendOtpDemo(): void {
    this.demoOtpStandard.set('');
    this.demoOtpCountdown.set(60);
  }
}
