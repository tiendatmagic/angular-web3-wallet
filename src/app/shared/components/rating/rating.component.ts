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
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { TranslationService } from '@core/services/translation.service';

let nextRatingId = 0;

@Component({
  selector: 'app-rating',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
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
  private readonly maxSignal = signal<number>(5);
  private readonly disabledSignal = signal<boolean>(false);
  private readonly readonlySignal = signal<boolean>(false);
  private readonly allowHalfSignal = signal<boolean>(false);
  private readonly allowClearSignal = signal<boolean>(true);

  @Input() id = '';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color: 'warning' | 'primary' | 'danger' = 'warning';
  @Input() showValue = false;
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
  public readonly displayValue = computed(() => this.hoverSignal() ?? this.valueSignal());
  public readonly isInteractive = computed(() => !this.disabledSignal() && !this.readonlySignal());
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

  public getStarFillPercent(star: number): number {
    const current = this.displayValue();
    if (current >= star) return 100;
    if (this.allowHalfSignal() && current >= star - 0.5) return 50;
    return 0;
  }

  public onStarPointerMove(star: number, event: PointerEvent): void {
    if (!this.isInteractive()) return;
    const next = this.resolvePointerValue(star, event);
    if (this.hoverSignal() !== next) {
      this.hoverSignal.set(next);
      this.hoverChange.emit(next);
    }
  }

  public onMouseLeave(): void {
    if (this.hoverSignal() !== null) {
      this.hoverSignal.set(null);
      this.hoverChange.emit(null);
    }
  }

  public onStarClick(star: number, event: MouseEvent): void {
    if (!this.isInteractive()) return;
    const next = this.resolvePointerValue(star, event);
    const finalVal = this.allowClearSignal() && next === this.valueSignal() ? 0 : next;
    this.commitValue(finalVal);
  }

  public onKeydown(event: KeyboardEvent): void {
    if (!this.isInteractive()) return;
    const step = this.allowHalfSignal() ? 0.5 : 1;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        this.commitValue(this.clamp(this.valueSignal() + step));
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        this.commitValue(this.clamp(this.valueSignal() - step));
        break;
      case 'Home':
        event.preventDefault();
        this.commitValue(step);
        break;
      case 'End':
        event.preventDefault();
        this.commitValue(this.maxSignal());
        break;
      case '0':
      case 'Backspace':
      case 'Delete':
        if (this.allowClearSignal()) {
          event.preventDefault();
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
