import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { TranslationService } from '@core/services/translation.service';

export interface StarVisualState {
  readonly star: number;
  readonly solidPercent: 0 | 50 | 100;
  readonly previewAddLeft: string | null;
  readonly previewAddWidth: string | null;
  readonly previewAddJustify: 'start' | 'end';
  readonly previewRemoveLeft: string | null;
  readonly previewRemoveWidth: string | null;
  readonly previewRemoveJustify: 'start' | 'end';
  readonly isClearDimmed: boolean;
  readonly isHoveredStar: boolean;
}

let nextRatingId = 0;

@Component({
  selector: 'app-rating',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TooltipDirective],
  templateUrl: './rating.component.html',
  host: {
    class: 'inline-block align-middle',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
})
export class RatingComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly formFieldContext = inject(FORM_FIELD_CONTEXT, { optional: true });
  private readonly translationService = inject(TranslationService);
  private readonly autoId = `app-rating-${++nextRatingId}`;

  private readonly valueSignal = signal<number>(0);
  private readonly hoverSignal = signal<number | null>(null);
  private readonly justCommittedSignal = signal<boolean>(false);
  private readonly maxSignal = signal<number>(5);
  private readonly disabledSignal = signal<boolean>(false);
  private readonly readonlySignal = signal<boolean>(false);
  private readonly allowHalfSignal = signal<boolean>(false);
  private readonly allowClearSignal = signal<boolean>(true);

  @Input() id = '';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color: 'warning' | 'primary' | 'danger' = 'warning';
  @Input() showValue = false;
  @Input() showHoverHint = false;
  @Input() labels: readonly string[] = [];

  @Input() set value(val: number) {
    this.valueSignal.set(this.clamp(Number(val) || 0));
  }
  get value(): number {
    return this.valueSignal();
  }

  @Input() set max(val: number) {
    const parsed = Math.max(1, Math.round(Number(val) || 5));
    this.maxSignal.set(parsed);
  }
  get max(): number {
    return this.maxSignal();
  }

  @Input() set disabled(val: boolean) {
    this.disabledSignal.set(Boolean(val));
  }
  get disabled(): boolean {
    return this.disabledSignal();
  }

  @Input() set readonly(val: boolean) {
    this.readonlySignal.set(Boolean(val));
  }
  get readonly(): boolean {
    return this.readonlySignal();
  }

  @Input() set allowHalf(val: boolean) {
    this.allowHalfSignal.set(Boolean(val));
  }
  get allowHalf(): boolean {
    return this.allowHalfSignal();
  }

  @Input() set allowClear(val: boolean) {
    this.allowClearSignal.set(Boolean(val));
  }
  get allowClear(): boolean {
    return this.allowClearSignal();
  }

  @Output() valueChange = new EventEmitter<number>();
  @Output() hoverChange = new EventEmitter<number | null>();

  public readonly resolvedId = computed(() => this.id || this.autoId);
  public readonly stars = computed<readonly number[]>(() =>
    Array.from({ length: this.maxSignal() }, (_, i) => i + 1)
  );
  public readonly isInteractive = computed(() => !this.disabledSignal() && !this.readonlySignal());
  public readonly isClearPreview = computed(() => {
    const hover = this.hoverSignal();
    const committed = this.valueSignal();
    return (
      this.isInteractive() &&
      !this.justCommittedSignal() &&
      hover !== null &&
      this.allowClearSignal() &&
      committed > 0 &&
      hover === committed
    );
  });
  public readonly isHoverPreviewActive = computed(() => {
    const hover = this.hoverSignal();
    const committed = this.valueSignal();
    return (
      this.isInteractive() &&
      !this.justCommittedSignal() &&
      hover !== null &&
      (hover !== committed || (this.allowClearSignal() && committed > 0))
    );
  });
  public readonly displayValue = computed(() =>
    this.isHoverPreviewActive() ? (this.hoverSignal() ?? this.valueSignal()) : this.valueSignal()
  );
  public readonly starStates = computed<readonly StarVisualState[]>(() => {
    const max = this.maxSignal();
    const committed = this.valueSignal();
    const hover = this.hoverSignal();
    const previewActive = this.isHoverPreviewActive();
    const clearMode = this.isClearPreview();
    const allowHalf = this.allowHalfSignal();
    const hoveredStar = previewActive && hover !== null ? Math.ceil(hover) : -1;

    return Array.from({ length: max }, (_, i): StarVisualState => {
      const star = i + 1;
      const committedPct = this.getFillPercentForValue(star, committed, allowHalf);
      const isHoveredStar = star === hoveredStar;

      if (!previewActive || hover === null) {
        return {
          star,
          solidPercent: committedPct,
          previewAddLeft: null,
          previewAddWidth: null,
          previewAddJustify: 'start',
          previewRemoveLeft: null,
          previewRemoveWidth: null,
          previewRemoveJustify: 'start',
          isClearDimmed: false,
          isHoveredStar: false,
        };
      }

      if (clearMode) {
        return {
          star,
          solidPercent: committedPct,
          previewAddLeft: null,
          previewAddWidth: null,
          previewAddJustify: 'start',
          previewRemoveLeft: null,
          previewRemoveWidth: null,
          previewRemoveJustify: 'start',
          isClearDimmed: true,
          isHoveredStar,
        };
      }

      const hoverPct = this.getFillPercentForValue(star, hover, allowHalf);
      const solidPercent = Math.min(committedPct, hoverPct) as 0 | 50 | 100;

      let previewAddLeft: string | null = null;
      let previewAddWidth: string | null = null;
      let previewAddJustify: 'start' | 'end' = 'start';
      if (hoverPct > committedPct) {
        if (committedPct === 0 && hoverPct === 50) {
          previewAddLeft = '0%';
          previewAddWidth = '50%';
          previewAddJustify = 'start';
        } else if (committedPct === 50 && hoverPct === 100) {
          previewAddLeft = '50%';
          previewAddWidth = '50%';
          previewAddJustify = 'end';
        } else {
          previewAddLeft = '0%';
          previewAddWidth = '100%';
          previewAddJustify = 'start';
        }
      }

      let previewRemoveLeft: string | null = null;
      let previewRemoveWidth: string | null = null;
      let previewRemoveJustify: 'start' | 'end' = 'start';
      if (committedPct > hoverPct) {
        if (hoverPct === 0 && committedPct === 50) {
          previewRemoveLeft = '0%';
          previewRemoveWidth = '50%';
          previewRemoveJustify = 'start';
        } else if (hoverPct === 50 && committedPct === 100) {
          previewRemoveLeft = '50%';
          previewRemoveWidth = '50%';
          previewRemoveJustify = 'end';
        } else {
          previewRemoveLeft = '0%';
          previewRemoveWidth = '100%';
          previewRemoveJustify = 'start';
        }
      }

      return {
        star,
        solidPercent,
        previewAddLeft,
        previewAddWidth,
        previewAddJustify,
        previewRemoveLeft,
        previewRemoveWidth,
        previewRemoveJustify,
        isClearDimmed: false,
        isHoveredStar,
      };
    });
  });
  public readonly hoverHintText = computed(() => {
    this.translationService.currentLang();
    if (!this.isHoverPreviewActive()) return '';
    const hover = this.hoverSignal();
    const committed = this.valueSignal();
    if (hover === null) return '';
    if (this.isClearPreview()) {
      return this.translationService.t('cards.rating.click_to_clear');
    }
    if (committed > 0) {
      return `${committed} → ${hover}`;
    }
    return `${this.translationService.t('cards.rating.preview_label')} · ${hover} / ${this.maxSignal()}`;
  });
  public readonly activeLabel = computed(() => {
    const val = this.displayValue();
    if (!val || this.labels.length === 0) return '';
    const idx = Math.max(0, Math.min(Math.ceil(val) - 1, this.labels.length - 1));
    return this.labels[idx] || '';
  });
  public readonly ratingAria = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.rating.rating_aria');
  });
  public readonly rateStarAria = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.rating.rate_star_aria');
  });

  private onChange: (val: number) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    this.formFieldContext?.registerControlId(this.resolvedId());
  }

  ngOnDestroy(): void {
    this.formFieldContext?.unregisterControlId(this.resolvedId());
  }

  public get iconSizeClass(): string {
    switch (this.size) {
      case 'sm':
        return 'w-4.5 h-4.5';
      case 'lg':
        return 'w-7 h-7';
      case 'md':
      default:
        return 'w-6 h-6';
    }
  }

  public get activeColorClass(): string {
    switch (this.color) {
      case 'primary':
        return 'text-[var(--color-primary)] dark:text-[var(--color-secondary)]';
      case 'danger':
        return 'text-rose-500 dark:text-rose-400';
      case 'warning':
      default:
        return 'text-amber-400 dark:text-amber-400';
    }
  }

  public get starHaloClass(): string {
    if (this.isClearPreview()) {
      return 'bg-slate-400/15 dark:bg-slate-500/25';
    }
    switch (this.color) {
      case 'primary':
        return 'bg-[var(--color-primary)]/12 dark:bg-[var(--color-secondary)]/20';
      case 'danger':
        return 'bg-rose-500/12 dark:bg-rose-400/20';
      case 'warning':
      default:
        return 'bg-amber-400/15 dark:bg-amber-400/20';
    }
  }

  public getStarFillPercent(star: number): number {
    return this.getFillPercentForValue(star, this.displayValue(), this.allowHalfSignal());
  }

  public onStarPointerMove(star: number, event: PointerEvent): void {
    if (!this.isInteractive()) return;
    const next = this.resolvePointerValue(star, event);
    if (this.hoverSignal() !== next) {
      this.justCommittedSignal.set(false);
      this.hoverSignal.set(next);
      this.hoverChange.emit(next);
    }
  }

  public onMouseLeave(): void {
    this.justCommittedSignal.set(false);
    if (this.hoverSignal() !== null) {
      this.hoverSignal.set(null);
      this.hoverChange.emit(null);
    }
  }

  public onStarClick(star: number, event: MouseEvent): void {
    if (!this.isInteractive()) return;
    const next = this.resolvePointerValue(star, event);
    const finalVal = this.allowClearSignal() && next === this.valueSignal() ? 0 : next;
    this.justCommittedSignal.set(true);
    this.commitValue(finalVal);
  }

  public onKeydown(event: KeyboardEvent): void {
    if (!this.isInteractive()) return;
    const step = this.allowHalfSignal() ? 0.5 : 1;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        this.justCommittedSignal.set(true);
        this.commitValue(this.clamp(this.valueSignal() + step));
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        this.justCommittedSignal.set(true);
        this.commitValue(this.clamp(this.valueSignal() - step));
        break;
      case 'Home':
        event.preventDefault();
        this.justCommittedSignal.set(true);
        this.commitValue(step);
        break;
      case 'End':
        event.preventDefault();
        this.justCommittedSignal.set(true);
        this.commitValue(this.maxSignal());
        break;
      case '0':
      case 'Backspace':
      case 'Delete':
        if (this.allowClearSignal()) {
          event.preventDefault();
          this.justCommittedSignal.set(true);
          this.commitValue(0);
        }
        break;
    }
  }

  writeValue(value: number | null | undefined): void {
    this.valueSignal.set(this.clamp(Number(value) || 0));
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledSignal.set(isDisabled);
  }

  private getFillPercentForValue(star: number, current: number, allowHalf: boolean): 0 | 50 | 100 {
    if (current >= star) return 100;
    if (allowHalf && current >= star - 0.5) return 50;
    return 0;
  }

  private resolvePointerValue(star: number, event: MouseEvent | PointerEvent): number {
    if (!this.allowHalfSignal()) return star;
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return star;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0) return star;
    const isLeftHalf = event.clientX - rect.left <= rect.width / 2;
    return isLeftHalf ? star - 0.5 : star;
  }

  private commitValue(val: number): void {
    this.valueSignal.set(val);
    this.valueChange.emit(val);
    this.onChange(val);
    this.onTouched();
  }

  private clamp(val: number): number {
    return Math.max(0, Math.min(this.maxSignal(), val));
  }
}
