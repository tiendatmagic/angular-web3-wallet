import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { ButtonComponent } from '../button/button.component';
import { LogoComponent } from '../logo/logo.component';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';
import { generateQrMatrix, QrErrorCorrectionLevel, QrMatrix } from './qr-encoder';

export type QrStatus = 'active' | 'loading' | 'expired';
export type QrDotStyle = 'square' | 'rounded';

interface QrRenderState {
  readonly matrix: QrMatrix | null;
  readonly error: string | null;
}

@Component({
  selector: 'app-qr-code',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, ButtonComponent, LogoComponent],
  templateUrl: './qr-code.component.html',
  host: {
    class: 'inline-block',
  },
})
export class QrCodeComponent {
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  @ViewChild('svgEl') svgEl?: ElementRef<SVGSVGElement>;

  private readonly valueSignal = signal<string>('');
  private readonly levelSignal = signal<QrErrorCorrectionLevel>('M');
  private readonly marginSignal = signal<number>(2);
  private readonly dotStyleSignal = signal<QrDotStyle>('square');
  private readonly maxVersionSignal = signal<number>(40);
  private readonly centerLogoUrlSignal = signal<string>('');
  private readonly showAppLogoSignal = signal<boolean>(false);

  @Input() set value(val: string) {
    this.valueSignal.set(val || '');
  }
  get value(): string {
    return this.valueSignal();
  }

  @Input() set level(val: QrErrorCorrectionLevel) {
    this.levelSignal.set(val || 'M');
  }
  get level(): QrErrorCorrectionLevel {
    return this.levelSignal();
  }

  @Input() set margin(val: number) {
    const parsed = Math.floor(Number(val));
    this.marginSignal.set(Number.isFinite(parsed) ? Math.max(0, parsed) : 0);
  }
  get margin(): number {
    return this.marginSignal();
  }

  @Input() set dotStyle(val: QrDotStyle) {
    this.dotStyleSignal.set(val || 'square');
  }
  get dotStyle(): QrDotStyle {
    return this.dotStyleSignal();
  }

  @Input() set maxVersion(val: number) {
    const parsed = Math.floor(Number(val));
    this.maxVersionSignal.set(Number.isFinite(parsed) ? Math.min(40, Math.max(1, parsed)) : 40);
  }
  get maxVersion(): number {
    return this.maxVersionSignal();
  }

  @Input() set centerLogoUrl(val: string) {
    this.centerLogoUrlSignal.set(val || '');
  }
  get centerLogoUrl(): string {
    return this.centerLogoUrlSignal();
  }

  @Input() set showAppLogo(val: boolean) {
    this.showAppLogoSignal.set(Boolean(val));
  }
  get showAppLogo(): boolean {
    return this.showAppLogoSignal();
  }

  @Input() size = 180;
  @Input() fgColor = '#0f172a';
  @Input() bgColor = '#ffffff';
  @Input() status: QrStatus = 'active';
  @Input() label = '';
  @Input() downloadable = false;
  @Input() copyable = false;
  @Input() fileName = 'qr-code';

  @Output() refresh = new EventEmitter<void>();

  public readonly hasCenterLogo = computed(
    () => Boolean(this.centerLogoUrlSignal() || this.showAppLogoSignal())
  );

  // Auto-upgrade ECC to H when a center logo obscures the middle of the QR code
  public readonly effectiveLevel = computed<QrErrorCorrectionLevel>(() =>
    this.hasCenterLogo() ? 'H' : this.levelSignal()
  );

  private readonly qrState = computed<QrRenderState>(() => {
    try {
      const matrix = generateQrMatrix(this.valueSignal() || ' ', this.effectiveLevel(), {
        maxVersion: this.maxVersionSignal(),
      });
      return { matrix, error: null };
    } catch (err) {
      return {
        matrix: null,
        error: err instanceof Error ? err.message : 'Unable to encode QR payload.',
      };
    }
  });

  public readonly qrMatrix = computed(() => this.qrState().matrix);
  public readonly encodeError = computed(() => this.qrState().error);

  public readonly viewBoxSize = computed(
    () => (this.qrMatrix()?.size ?? 21) + this.marginSignal() * 2
  );

  public readonly modulesPath = computed(() => {
    const matrix = this.qrMatrix();
    if (!matrix) return '';

    const offset = this.marginSignal();
    const size = matrix.size;
    const isRounded = this.dotStyleSignal() === 'rounded';
    const parts: string[] = [];

    if (isRounded) {
      for (let r = 0; r < size; r++) {
        const row = matrix.modules[r];
        const y = r + offset;
        for (let c = 0; c < size; c++) {
          if (!row[c]) continue;
          const x = c + offset;
          parts.push(
            `M${x}.34 ${y}h.34a.34 .34 0 0 1 .34 .34v.34a.34 .34 0 0 1 -.34 .34h-.34a.34 .34 0 0 1 -.34 -.34v-.34a.34 .34 0 0 1 .34 -.34z`
          );
        }
      }
      return parts.join('');
    }

    // Merge adjacent dark modules per row into a single sub-path to minimize SVG size
    for (let r = 0; r < size; r++) {
      const row = matrix.modules[r];
      const y = r + offset;
      let c = 0;
      while (c < size) {
        if (!row[c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < size && row[c]) c++;
        const runLen = c - start;
        parts.push(`M${start + offset} ${y}h${runLen}.02v1.02h-${runLen}.02z`);
      }
    }
    return parts.join('');
  });

  public readonly logoBoxSize = computed(() => Math.round(Math.max(28, this.size * 0.22)));

  public readonly uiLabels = computed(() => {
    this.translationService.currentLang();
    return {
      copy: this.translationService.t('cards.qr_code.copy_btn'),
      download: this.translationService.t('cards.qr_code.download_btn'),
      expired: this.translationService.t('cards.qr_code.expired_title'),
      overflow: this.translationService.t('cards.qr_code.overflow_title'),
      refresh: this.translationService.t('cards.qr_code.refresh_btn'),
      loading: this.translationService.t('common.loading'),
    };
  });

  public async copyValue(): Promise<void> {
    if (!this.isBrowser || !this.valueSignal()) return;
    try {
      await navigator.clipboard.writeText(this.valueSignal());
      this.toastService.success(this.translationService.t('common.copied_to_clipboard'));
    } catch {
      this.toastService.error(this.translationService.t('common.error'));
    }
  }

  public downloadSvg(): void {
    if (!this.isBrowser || !this.svgEl?.nativeElement || this.encodeError()) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(this.svgEl.nativeElement);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.fileName || 'qr-code'}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
