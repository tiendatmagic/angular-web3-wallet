import { Component, ChangeDetectionStrategy, DestroyRef, ViewChild, inject, signal } from '@angular/core';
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
  @ViewChild('standardOtpInput') standardOtpInput?: InputOtpComponent;

  private readonly destroyRef = inject(DestroyRef);
  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  public readonly demoOtpStandard = signal<string>('582910');
  public readonly demoOtpPin = signal<string>('1234');
  public readonly demoOtpAlpha = signal<string>('WEB3W7');
  public readonly demoOtpError = signal<string>('888');
  public readonly demoOtpDisabled = signal<string>('999111');
  public readonly demoOtpMaskToggle = signal<boolean>(false);
  public readonly demoOtpCountdown = signal<number>(0);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
      }
    });
  }

  public resendOtpDemo(): void {
    if (this.demoOtpCountdown() > 0) return;

    this.demoOtpStandard.set('');
    this.demoOtpCountdown.set(60);
    this.standardOtpInput?.focusInput();

    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.countdownTimer = setInterval(() => {
      const next = this.demoOtpCountdown() - 1;
      if (next <= 0) {
        this.demoOtpCountdown.set(0);
        if (this.countdownTimer) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
        }
      } else {
        this.demoOtpCountdown.set(next);
      }
    }, 1000);
  }
}
