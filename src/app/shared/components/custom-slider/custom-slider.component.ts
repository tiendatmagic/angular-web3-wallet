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
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export type SliderRangeValue = [number, number];

@Component({
  selector: 'app-custom-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './custom-slider.component.html',
  host: {
    class: 'block',
    '(window:pointermove)': 'onWindowPointerMove($event)',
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
  @ViewChild('trackBar') trackBar?: ElementRef<HTMLElement>;

  public readonly value = signal<number>(0);
  public readonly rangeStart = signal<number>(0);
  public readonly rangeEnd = signal<number>(100);
  public readonly activeThumb = signal<'start' | 'end'>('end');
  public readonly focusedThumb = signal<'start' | 'end' | 'single' | null>(null);
  public readonly hoveredThumb = signal<'start' | 'end' | 'single' | null>(null);
  public readonly isHovered = signal<boolean>(false);
  public readonly isDragging = signal<boolean>(false);

  private readonly minSignal = signal<number>(0);
  private readonly maxSignal = signal<number>(100);
  private readonly stepSignal = signal<number>(1);
  private readonly marksSignal = signal<boolean>(false);
  private readonly disabledSignal = signal<boolean>(false);
  private readonly rangeSignal = signal<boolean>(false);
  private readonly minGapSignal = signal<number>(0);
  private readonly showValueLabelSignal = signal<boolean>(true);
  private readonly valueLabelDisplaySignal = signal<'auto' | 'always'>('auto');
  private readonly dragModeSignal = signal<'auto' | 'smooth-snap' | 'step'>('auto');
  private readonly dragSingleVisual = signal<number | null>(null);
  private readonly dragStartVisual = signal<number | null>(null);
  private readonly dragEndVisual = signal<number | null>(null);

  private activePointerId: number | null = null;
  private pendingRangeValue: SliderRangeValue | null = null;

  @Input() set min(val: number) {
    const parsed = Number(val);
    this.minSignal.set(Number.isFinite(parsed) ? parsed : 0);
    this.reclampValues();
  }
  get min(): number {
    return this.minSignal();
  }

  @Input() set max(val: number) {
    const parsed = Number(val);
    this.maxSignal.set(Number.isFinite(parsed) ? parsed : 100);
    this.reclampValues();
  }
  get max(): number {
    return this.maxSignal();
  }

  @Input() set step(val: number) {
    const parsed = Number(val);
    this.stepSignal.set(Number.isFinite(parsed) && parsed > 0 ? parsed : 1);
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
    const next = Boolean(val);
    this.rangeSignal.set(next);
    if (next && this.pendingRangeValue) {
      const [start, end] = this.normalizeRange(
        this.pendingRangeValue[0],
        this.pendingRangeValue[1]
      );
      this.rangeStart.set(start);
      this.rangeEnd.set(end);
      this.pendingRangeValue = null;
    }
  }
  get range(): boolean {
    return this.rangeSignal();
  }

  @Input() set minGap(val: number) {
    const parsed = Number(val);
    this.minGapSignal.set(Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
    if (this.rangeSignal()) {
      const [start, end] = this.normalizeRange(this.rangeStart(), this.rangeEnd());
      this.rangeStart.set(start);
      this.rangeEnd.set(end);
    }
  }
  get minGap(): number {
    return this.minGapSignal();
  }

  @Input() set showValueLabel(val: boolean) {
    this.showValueLabelSignal.set(Boolean(val));
  }
  get showValueLabel(): boolean {
    return this.showValueLabelSignal();
  }

  @Input() set valueLabelDisplay(val: 'auto' | 'always') {
    this.valueLabelDisplaySignal.set(val === 'always' ? 'always' : 'auto');
  }
  get valueLabelDisplay(): 'auto' | 'always' {
    return this.valueLabelDisplaySignal();
  }

  @Input() set dragMode(val: 'auto' | 'smooth-snap' | 'step') {
    if (val === 'smooth-snap' || val === 'step') {
      this.dragModeSignal.set(val);
    } else {
      this.dragModeSignal.set('auto');
    }
  }
  get dragMode(): 'auto' | 'smooth-snap' | 'step' {
    return this.dragModeSignal();
  }

  @Input() color: 'primary' | 'secondary' | 'neutral' = 'primary';

  @Input('value') set setValue(val: number) {
    const parsed = Number(val);
    this.value.set(this.clamp(Number.isFinite(parsed) ? parsed : this.minSignal()));
  }

  @Input('rangeValue') set setRangeValue(val: SliderRangeValue) {
    if (!Array.isArray(val) || val.length < 2) return;
    const [start, end] = this.normalizeRange(Number(val[0]), Number(val[1]));
    this.rangeStart.set(start);
    this.rangeEnd.set(end);
    this.pendingRangeValue = null;
  }

  @Output() valueChange = new EventEmitter<number>();
  @Output() rangeValueChange = new EventEmitter<SliderRangeValue>();

  public readonly effectiveMax = computed(() => Math.max(this.minSignal(), this.maxSignal()));

  private readonly effectiveSmoothDrag = computed(() => {
    const mode = this.dragModeSignal();
    if (mode === 'smooth-snap') return true;
    if (mode === 'step') return false;
    return this.marksSignal() && this.markPositions().length > 0;
  });

  public readonly percentage = computed(() => {
    const visual = this.dragSingleVisual();
    return this.toPercent(
      this.isDragging() && this.effectiveSmoothDrag() && visual !== null ? visual : this.value()
    );
  });

  public readonly startPercentage = computed(() => {
    const visual = this.dragStartVisual();
    return this.toPercent(
      this.isDragging() && this.effectiveSmoothDrag() && visual !== null ? visual : this.rangeStart()
    );
  });

  public readonly endPercentage = computed(() => {
    const visual = this.dragEndVisual();
    return this.toPercent(
      this.isDragging() && this.effectiveSmoothDrag() && visual !== null ? visual : this.rangeEnd()
    );
  });

  public readonly filledLeftPercentage = computed(() => {
    return this.rangeSignal() ? this.startPercentage() : 0;
  });

  public readonly filledWidthPercentage = computed(() => {
    return this.rangeSignal()
      ? Math.max(0, this.endPercentage() - this.startPercentage())
      : this.percentage();
  });

  public readonly isTooltipVisible = computed(() => {
    if (!this.showValueLabelSignal()) return false;
    if (this.valueLabelDisplaySignal() === 'always') return true;
    return this.isHovered() || this.isDragging() || this.focusedThumb() !== null;
  });

  public readonly shouldMergeTooltips = computed(() => {
    return this.rangeSignal() && this.endPercentage() - this.startPercentage() < 12;
  });

  public readonly mergedTooltipPercentage = computed(() => {
    return (this.startPercentage() + this.endPercentage()) / 2;
  });

  public readonly mergedTooltipText = computed(() => {
    const start = this.rangeStart();
    const end = this.rangeEnd();
    return start === end ? `${start}` : `${start} – ${end}`;
  });

  public readonly markPositions = computed(() => {
    if (!this.marksSignal()) return [];
    const span = this.effectiveMax() - this.minSignal();
    const step = this.stepSignal();
    if (span <= 0 || step <= 0) return [];

    const rawCount = span / step;
    if (rawCount <= 0 || rawCount > 40) return [];

    const rounded = Math.round(rawCount);
    const isExact = Math.abs(rawCount - rounded) < 1e-6;
    const count = isExact ? rounded : Math.floor(rawCount + 1e-6);

    const positions: number[] = [];
    for (let i = 0; i <= count; i++) {
      const valueAtStep = isExact && i === count ? this.effectiveMax() : this.minSignal() + i * step;
      positions.push(this.toPercent(valueAtStep));
    }
    return positions;
  });

  private onChange: (value: number | SliderRangeValue) => void = () => {};
  private onTouched: () => void = () => {};

  public onInput(event: Event): void {
    if (this.disabledSignal()) return;
    const target = event.target as HTMLInputElement;
    const val = this.clamp(Number(target.value));
    if (Number(target.value) !== val) {
      target.value = String(val);
    }
    this.value.set(val);
    this.valueChange.emit(val);
    this.onChange(val);
  }

  public onRangeStartInput(event: Event): void {
    if (this.disabledSignal()) return;
    this.activeThumb.set('start');
    const target = event.target as HTMLInputElement;
    const raw = Number(target.value);
    const nextStart = this.clampRangeStart(raw);
    if (target.value !== String(nextStart)) {
      target.value = String(nextStart);
    }
    const changed = nextStart !== this.rangeStart();
    this.rangeStart.set(nextStart);
    if (changed) {
      this.emitRange();
    }
  }

  public onRangeEndInput(event: Event): void {
    if (this.disabledSignal()) return;
    this.activeThumb.set('end');
    const target = event.target as HTMLInputElement;
    const raw = Number(target.value);
    const nextEnd = this.clampRangeEnd(raw);
    if (target.value !== String(nextEnd)) {
      target.value = String(nextEnd);
    }
    const changed = nextEnd !== this.rangeEnd();
    this.rangeEnd.set(nextEnd);
    if (changed) {
      this.emitRange();
    }
  }

  public onTrackPointerDown(event: PointerEvent): void {
    if (this.disabledSignal()) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    event.preventDefault();
    this.isDragging.set(true);
    this.activePointerId = event.pointerId;
    const pointerVal = this.getPointerValue(event.clientX);
    if (pointerVal === null) return;

    if (!this.rangeSignal()) {
      this.hoveredThumb.set('single');
      this.applySinglePointerValue(pointerVal);
      return;
    }

    const chosen = this.pickClosestThumb(pointerVal);
    this.activeThumb.set(chosen);
    this.hoveredThumb.set(chosen);
    this.applyRangePointerValue(chosen, pointerVal);
  }

  public onWindowPointerMove(event: PointerEvent): void {
    if (!this.isDragging()) return;
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;
    const pointerVal = this.getPointerValue(event.clientX);
    if (pointerVal === null) return;

    if (!this.rangeSignal()) {
      this.applySinglePointerValue(pointerVal);
      return;
    }

    this.applyRangePointerValue(this.activeThumb(), pointerVal);
  }

  public onTrackPointerMove(event: PointerEvent): void {
    if (this.disabledSignal() || this.isDragging()) return;
    if (!this.rangeSignal()) {
      this.hoveredThumb.set('single');
      return;
    }
    const pointerVal = this.getPointerValue(event.clientX);
    if (pointerVal === null) return;
    this.hoveredThumb.set(this.pickClosestThumb(pointerVal));
  }

  public onTrackPointerEnter(): void {
    if (!this.disabledSignal()) {
      this.isHovered.set(true);
      if (!this.rangeSignal()) {
        this.hoveredThumb.set('single');
      }
    }
  }

  public onTrackPointerLeave(): void {
    this.isHovered.set(false);
    if (!this.isDragging()) {
      this.hoveredThumb.set(null);
    }
  }

  public onPointerEnd(): void {
    if (this.isDragging()) {
      this.isDragging.set(false);
      this.activePointerId = null;
      this.dragSingleVisual.set(null);
      this.dragStartVisual.set(null);
      this.dragEndVisual.set(null);
      this.onTouched();
    }
  }

  public onChangeEvent(_event: Event): void {
    this.onTouched();
  }

  public isMarkActive(pos: number): boolean {
    const epsilon = 1e-6;
    if (this.rangeSignal()) {
      return pos >= this.startPercentage() - epsilon && pos <= this.endPercentage() + epsilon;
    }
    return pos <= this.percentage() + epsilon;
  }

  public isThumbHighlighted(thumb: 'start' | 'end' | 'single'): boolean {
    if (this.disabledSignal()) return false;
    if (this.focusedThumb() === thumb) return true;
    if (this.isDragging()) {
      return thumb === 'single' ? true : this.activeThumb() === thumb;
    }
    return this.hoveredThumb() === thumb;
  }

  public getTooltipPositionClass(pct: number): string {
    if (pct <= 4) return 'left-0 translate-x-0';
    if (pct >= 96) return 'right-0 translate-x-0';
    return 'left-1/2 -translate-x-1/2';
  }

  writeValue(value: number | SliderRangeValue | null | undefined): void {
    if (value === undefined || value === null) return;
    if (Array.isArray(value) && value.length >= 2) {
      if (this.rangeSignal()) {
        const [start, end] = this.normalizeRange(Number(value[0]), Number(value[1]));
        this.rangeStart.set(start);
        this.rangeEnd.set(end);
        this.pendingRangeValue = null;
      } else {
        this.pendingRangeValue = [Number(value[0]), Number(value[1])];
      }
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

  get thumbColorClass(): string {
    switch (this.color) {
      case 'primary':
        return 'bg-[var(--color-primary)]';
      case 'secondary':
        return 'bg-[var(--color-secondary)]';
      case 'neutral':
        return 'bg-slate-400 dark:bg-slate-600';
    }
  }

  get thumbRingClass(): string {
    const ringSize = this.isDragging() ? 'ring-[6px]' : 'ring-4';
    switch (this.color) {
      case 'primary':
        return `${ringSize} ring-[var(--color-primary)]/20`;
      case 'secondary':
        return `${ringSize} ring-[var(--color-secondary)]/20`;
      case 'neutral':
        return `${ringSize} ring-slate-500/20`;
    }
  }

  get activeMarkClass(): string {
    switch (this.color) {
      case 'primary':
        return 'bg-white/85';
      case 'secondary':
        return 'bg-white/85';
      case 'neutral':
        return 'bg-white/85 dark:bg-slate-200/80';
    }
  }

  get inactiveMarkClass(): string {
    return 'bg-slate-400/50 dark:bg-slate-600/50';
  }

  private getPointerValue(clientX: number): number | null {
    const el = this.trackBar?.nativeElement;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return null;

    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return this.minSignal() + ratio * (this.effectiveMax() - this.minSignal());
  }

  private pickClosestThumb(pointerVal: number): 'start' | 'end' {
    const start = this.rangeStart();
    const end = this.rangeEnd();
    const distStart = Math.abs(pointerVal - start);
    const distEnd = Math.abs(pointerVal - end);

    if (distStart < distEnd) return 'start';
    if (distEnd < distStart) return 'end';
    if (start === end) {
      return pointerVal < start ? 'start' : 'end';
    }
    return this.activeThumb();
  }

  private applySinglePointerValue(pointerVal: number): void {
    this.dragSingleVisual.set(this.effectiveSmoothDrag() ? this.clamp(pointerVal) : null);
    const snapped = this.snapToStep(pointerVal);
    if (snapped !== this.value()) {
      this.value.set(snapped);
      this.valueChange.emit(snapped);
      this.onChange(snapped);
    }
  }

  private applyRangePointerValue(thumb: 'start' | 'end', pointerVal: number): void {
    const gap = this.getEffectiveMinGap();
    const useSmooth = this.effectiveSmoothDrag();
    if (thumb === 'start') {
      const maxVisual = this.rangeEnd() - gap;
      this.dragStartVisual.set(useSmooth ? this.clamp(Math.min(pointerVal, maxVisual)) : null);
      const nextStart = this.clampRangeStart(pointerVal);
      if (nextStart !== this.rangeStart()) {
        this.rangeStart.set(nextStart);
        this.emitRange();
      }
    } else {
      const minVisual = this.rangeStart() + gap;
      this.dragEndVisual.set(useSmooth ? this.clamp(Math.max(pointerVal, minVisual)) : null);
      const nextEnd = this.clampRangeEnd(pointerVal);
      if (nextEnd !== this.rangeEnd()) {
        this.rangeEnd.set(nextEnd);
        this.emitRange();
      }
    }
  }

  private getEffectiveMinGap(): number {
    const span = this.effectiveMax() - this.minSignal();
    const rawGap = Math.max(0, this.minGapSignal());
    if (rawGap === 0 || span <= 0) return 0;
    const step = this.stepSignal();
    const aligned = Math.ceil(rawGap / step - 1e-9) * step;
    return Math.min(this.roundToStepPrecision(aligned), span);
  }

  private clampRangeStart(raw: number): number {
    const maxAllowed = this.rangeEnd() - this.getEffectiveMinGap();
    return this.clamp(Math.min(this.snapToStep(raw), maxAllowed));
  }

  private clampRangeEnd(raw: number): number {
    const minAllowed = this.rangeStart() + this.getEffectiveMinGap();
    return this.clamp(Math.max(this.snapToStep(raw), minAllowed));
  }

  private snapToStep(val: number): number {
    const minVal = this.minSignal();
    const step = this.stepSignal();
    const snapped = minVal + Math.round((val - minVal) / step) * step;
    return this.clamp(this.roundToStepPrecision(snapped));
  }

  private roundToStepPrecision(val: number): number {
    const stepStr = this.stepSignal().toString();
    const decimalPart = stepStr.includes('.') ? stepStr.split('.')[1] : '';
    const precision = decimalPart.length;
    if (precision === 0) return Math.round(val);
    const factor = 10 ** precision;
    return Math.round(val * factor) / factor;
  }

  private emitRange(): void {
    const tuple: SliderRangeValue = [this.rangeStart(), this.rangeEnd()];
    this.rangeValueChange.emit(tuple);
    this.onChange(tuple);
  }

  private toPercent(val: number): number {
    const minVal = this.minSignal();
    const maxVal = this.effectiveMax();
    if (maxVal === minVal) return 0;
    const pct = ((val - minVal) / (maxVal - minVal)) * 100;
    return Math.max(0, Math.min(100, pct));
  }

  private clamp(val: number): number {
    return Math.max(this.minSignal(), Math.min(this.effectiveMax(), val));
  }

  private reclampValues(): void {
    this.value.set(this.clamp(this.value()));
    if (this.rangeSignal()) {
      const [start, end] = this.normalizeRange(this.rangeStart(), this.rangeEnd());
      this.rangeStart.set(start);
      this.rangeEnd.set(end);
    }
  }

  private normalizeRange(a: number, b: number): SliderRangeValue {
    const minVal = this.minSignal();
    const maxVal = this.effectiveMax();
    const clampedA = this.clamp(Number.isFinite(a) ? a : minVal);
    const clampedB = this.clamp(Number.isFinite(b) ? b : maxVal);
    let start = this.snapToStep(Math.min(clampedA, clampedB));
    let end = this.snapToStep(Math.max(clampedA, clampedB));

    const gap = this.getEffectiveMinGap();
    if (gap > 0 && end - start < gap - 1e-9) {
      if (start + gap <= maxVal) {
        end = this.clamp(this.roundToStepPrecision(start + gap));
      } else {
        end = maxVal;
        start = this.clamp(this.roundToStepPrecision(end - gap));
      }
    }

    return [start, end];
  }
}
