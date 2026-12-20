import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { QrCodeComponent, QrDotStyle, QrStatus } from '@shared/components/qr-code/qr-code.component';
import { QrErrorCorrectionLevel } from '@shared/components/qr-code/qr-encoder';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { FormFieldComponent } from '@shared/components/form-field/form-field.component';
import { CardComponent } from '@shared/components/card/card.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-qr-code-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ComponentDocShellComponent,
    QrCodeComponent,
    CustomInputComponent,
    CustomSwitchComponent,
    TabGroupComponent,
    FormFieldComponent,
    CardComponent,
    TranslatePipe,
  ],
  templateUrl: './qr-code-page.component.html',
})
export class QrCodePageComponent {
  private readonly translationService = inject(TranslationService);
  private readonly toastService = inject(ToastService);

  public readonly qrValue = signal<string>('0x7a524895AecD597FC5946aDD0Ad5F5B2B1122222');
  public readonly dotStyle = signal<QrDotStyle>('square');
  public readonly ecLevel = signal<QrErrorCorrectionLevel>('H');
  public readonly showLogo = signal<boolean>(true);
  public readonly qrStatus = signal<QrStatus>('expired');

  public readonly styleOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'square', label: this.translationService.t('cards.qr_code.style_square') },
      { value: 'rounded', label: this.translationService.t('cards.qr_code.style_rounded') },
    ];
  });

  public readonly levelOptions: TabOption[] = [
    { value: 'L', label: 'L' },
    { value: 'M', label: 'M' },
    { value: 'Q', label: 'Q' },
    { value: 'H', label: 'H' },
  ];

  public readonly statusOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'active', label: this.translationService.t('cards.qr_code.status_active') },
      { value: 'loading', label: this.translationService.t('cards.qr_code.status_loading') },
      { value: 'expired', label: this.translationService.t('cards.qr_code.status_expired') },
    ];
  });

  public onRefreshQr(): void {
    this.qrStatus.set('active');
    this.toastService.success(this.translationService.t('cards.qr_code.refreshed_toast'));
  }
}
