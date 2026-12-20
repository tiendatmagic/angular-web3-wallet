import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  forwardRef,
  signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SliderRangeValue = [number, number];

@Component({
  selector: 'app-custom-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  templateUrl: './custom-slider.component.html',
  host: {
    class: 'block',
    '(window:pointerup)': 'onPointerEnd()',
    '(window:pointercancel)': 'onPointerEnd()',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSliderComponent),
      multi: true,
    },
  ],
})
export class CustomSliderComponent implements ControlValueAccessor {
  @ViewChild('trackContainer') trackContainer?: ElementRef<HTMLElement>;

  public readonly value = signal<number>(0);
  public readonly rangeStart = signal<number>(0);
  public readonly rangeEnd = signal<number>(100);
  public readonly activeThumb = signal<'start' | 'end'>('end');
  public readonly isDragging = signal<boolean>(false);

  private readonly minSignal = signal<number>(0);
  private readonly maxSignal = signal<number>(100);
  private readonly stepSignal = signal<number>(1);
  private readonly marksSignal = signal<boolean>(false);
  private readonly disabledSignal = signal<boolean>(false);
  private readonly rangeSignal = signal<boolean>(false);

  @Input() set min(val: number) {
    this.minSignal.set(Number(val) || 0);
  }
  get min(): number {
    return this.minSignal();
  }

  @Input() set max(val: number) {
    this.maxSignal.set(Number(val));
  }
  get max(): number {
    return this.maxSignal();
  }

  @Input() set step(val: number) {
    const parsed = Number(val);
    this.stepSignal.set(parsed > 0 ? parsed : 1);
  }
  get step(): number {
    return this.stepSignal();
  }

  @Input() set disabled(val: boolean) {
    this.disabledSignal.set(Boolean(val));
  }
  get disabled(): boolean {
    return this.disabledSignal();
  }

  @Input() set marks(val: boolean) {
    this.marksSignal.set(Boolean(val));
  }
  get marks(): boolean {
    return this.marksSignal();
  }

  @Input() set range(val: boolean) {
    this.rangeSignal.set(Boolean(val));
  }
  get range(): boolean {
    return this.rangeSignal();
  }

  @Input() minGap = 0;
  @Input() showValueLabel = false;
  @Input() color: 'primary' | 'secondary' | 'neutral' = 'primary';

  @Input('value') set setValue(val: number) {
    this.value.set(this.clamp(Number(val) || 0));
  }

  @Input('rangeValue') set setRangeValue(val: SliderRangeValue) {
    if (!Array.isArray(val) || val.length < 2) return;
    const [start, end] = this.normalizeRange(Number(val[0]), Number(val[1]));
    this.rangeStart.set(start);
    this.rangeEnd.set(end);
  }

  @Output() valueChange = new EventEmitter<number>();
  @Output() rangeValueChange = new EventEmitter<SliderRangeValue>();

  public readonly percentage = computed(() => {
    return this.toPercent(this.value());
  });

  public readonly startPercentage = computed(() => {
    return this.toPercent(this.rangeStart());
  });

  public readonly endPercentage = computed(() => {
    return this.toPercent(this.rangeEnd());
  });

  public readonly filledLeftPercentage = computed(() => {
    return this.rangeSignal() ? this.startPercentage() : 0;
  });

  public readonly filledWidthPercentage = computed(() => {
    return this.rangeSignal()
      ? Math.max(0, this.endPercentage() - this.startPercentage())
      : this.percentage();
  });

  public readonly markPositions = computed(() => {
    if (!this.marksSignal()) return [];
    const stepsCount = (this.maxSignal() - this.minSignal()) / this.stepSignal();
    if (stepsCount <= 0 || stepsCount > 40) return [];

    const positions: number[] = [];
    for (let i = 0; i <= stepsCount; i++) {
      positions.push((i / stepsCount) * 100);
    }
    return positions;
  });

  private onChange: (value: number | SliderRangeValue) => void = () => {};
  private onTouched: () => void = () => {};

  public onInput(event: Event): void {
    if (this.disabledSignal()) return;
    const val = this.clamp(Number((event.target as HTMLInputElement).value));
    this.value.set(val);
    this.valueChange.emit(val);
    this.onChange(val);
  }

  public onRangeStartInput(event: Event): void {
    if (this.disabledSignal()) return;
    this.activeThumb.set('start');
    const raw = Number((event.target as HTMLInputElement).value);
    const maxAllowed = this.rangeEnd() - this.minGap;
    const nextStart = this.clamp(Math.min(raw, maxAllowed));
    this.rangeStart.set(nextStart);
    this.emitRange();
  }

  public onRangeEndInput(event: Event): void {
    if (this.disabledSignal()) return;
    this.activeThumb.set('end');
    const raw = Number((event.target as HTMLInputElement).value);
    const minAllowed = this.rangeStart() + this.minGap;
    const nextEnd = this.clamp(Math.max(raw, minAllowed));
    this.rangeEnd.set(nextEnd);
    this.emitRange();
  }

  public onTrackPointerDown(event: PointerEvent): void {
    if (this.disabledSignal()) return;
    this.isDragging.set(true);
    if (!this.rangeSignal()) return;
    const el = this.trackContainer?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;

    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const pointerVal = this.minSignal() + ratio * (this.maxSignal() - this.minSignal());
    const distStart = Math.abs(pointerVal - this.rangeStart());
    const distEnd = Math.abs(pointerVal - this.rangeEnd());

    if (distStart < distEnd || (distStart === distEnd && pointerVal < this.rangeStart())) {
      this.activeThumb.set('start');
    } else {
      this.activeThumb.set('end');
    }
  }

  public onPointerEnd(): void {
    if (this.isDragging()) {
      this.isDragging.set(false);
    }
  }

  public onChangeEvent(_event: Event): void {
    this.onTouched();
  }

  public isMarkActive(pos: number): boolean {
    if (this.rangeSignal()) {
      return pos >= this.startPercentage() && pos <= this.endPercentage();
    }
    return pos <= this.percentage();
  }

  writeValue(value: number | SliderRangeValue | null | undefined): void {
    if (value === undefined || value === null) return;
    if (this.rangeSignal() && Array.isArray(value) && value.length >= 2) {
      const [start, end] = this.normalizeRange(Number(value[0]), Number(value[1]));
      this.rangeStart.set(start);
      this.rangeEnd.set(end);
    } else if (typeof value === 'number' || !Number.isNaN(Number(value))) {
      this.value.set(this.clamp(Number(value)));
    }
  }

  registerOnChange(fn: (value: number | SliderRangeValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledSignal.set(isDisabled);
  }

  get filledTrackClass(): string {
    switch (this.color) {
      case 'primary':
        return 'bg-[var(--color-primary)]';
      case 'secondary':
        return 'bg-[var(--color-secondary)]';
      case 'neutral':
        return 'bg-slate-400 dark:bg-slate-600';
    }
  }

  get thumbClass(): string {
    switch (this.color) {
      case 'primary':
        return 'bg-[var(--color-primary)] hover:scale-110 active:scale-95 focus:ring-4 focus:ring-[var(--color-primary)]/20';
      case 'secondary':
        return 'bg-[var(--color-secondary)] hover:scale-110 active:scale-95 focus:ring-4 focus:ring-[var(--color-secondary)]/20';
      case 'neutral':
        return 'bg-slate-400 dark:bg-slate-600 hover:scale-110 active:scale-95 focus:ring-4 focus:ring-slate-500/20';
    }
  }

  get activeMarkClass(): string {
    switch (this.color) {
      case 'primary':
        return 'bg-white/80 dark:bg-[var(--color-primary)]/80';
      case 'secondary':
        return 'bg-white/80 dark:bg-[var(--color-secondary)]/80';
      case 'neutral':
        return 'bg-white/80 dark:bg-slate-400';
    }
  }

  get inactiveMarkClass(): string {
    return 'bg-slate-400/50 dark:bg-slate-600/50';
  }

  private emitRange(): void {
    const tuple: SliderRangeValue = [this.rangeStart(), this.rangeEnd()];
    this.rangeValueChange.emit(tuple);
    this.onChange(tuple);
  }

  private toPercent(val: number): number {
    const minVal = this.minSignal();
    const maxVal = this.maxSignal();
    if (maxVal === minVal) return 0;
    const pct = ((val - minVal) / (maxVal - minVal)) * 100;
    return Math.max(0, Math.min(100, pct));
  }

  private clamp(val: number): number {
    return Math.max(this.minSignal(), Math.min(this.maxSignal(), val));
  }

  private normalizeRange(a: number, b: number): SliderRangeValue {
    const clampedA = this.clamp(Number.isFinite(a) ? a : this.minSignal());
    const clampedB = this.clamp(Number.isFinite(b) ? b : this.maxSignal());
    const start = Math.min(clampedA, clampedB);
    const end = Math.max(clampedA, clampedB);
    return [start, end];
  }
}
