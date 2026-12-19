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
  AfterViewInit,
  DestroyRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslationService } from '../../../core/services/translation.service';
import { IconComponent } from '../icon/icon.component';

export type OtpInputType = 'numeric' | 'alphanumeric' | 'any';
export type OtpInputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-input-otp',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './input-otp.component.html',
  host: { 'class': 'block max-w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputOtpComponent),
      multi: true
    }
  ]
})
export class InputOtpComponent implements ControlValueAccessor, AfterViewInit {
  @Input() length: number = 6;
  @Input() groupSize: number = 3;
  @Input() showSeparator: boolean = true;
  @Input() set mask(val: boolean) {
    this.maskSignal.set(Boolean(val));
  }
  get mask(): boolean {
    return this.maskSignal();
  }
  @Input() type: OtpInputType = 'numeric';
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() set invalid(val: boolean) {
    const next = Boolean(val);
    const shouldShake = this.isInitialized && !this._invalid && next && !this.disabled;
    this._invalid = next;
    if (next) {
      this.cancelSuccessWave();
    }
    if (shouldShake) {
      this.triggerErrorShake();
    }
  }
  get invalid(): boolean {
    return this._invalid;
  }
  @Input() size: OtpInputSize = 'md';
  @Input() autoFocus: boolean = false;
  @Input() placeholder: string = '';
  @Input() ariaLabel: string = '';

  @Output() valueChange = new EventEmitter<string>();
  @Output() completed = new EventEmitter<string>();

  @ViewChild('hiddenInput') hiddenInputRef!: ElementRef<HTMLInputElement>;

  valueSignal = signal<string>('');
  maskSignal = signal<boolean>(false);
  isFocusedSignal = signal<boolean>(false);
  focusedIndexSignal = signal<number>(0);
  isShakingSignal = signal<boolean>(false);
  isCompletedWaveSignal = signal<boolean>(false);
  pasteDelaysSignal = signal<Record<number, number>>({});

  slotsSignal = computed(() => Array.from({ length: this.length }, (_, i) => i));
  private readonly translationService = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private _invalid = false;
  private isInitialized = false;
  private waveBaseDelayMs = 30;
  private shakeTimer: ReturnType<typeof setTimeout> | null = null;
  private shakeResetTimer: ReturnType<typeof setTimeout> | null = null;
  private waveTimer: ReturnType<typeof setTimeout> | null = null;
  private pasteTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  get effectiveAriaLabel(): string {
    return this.ariaLabel || this.translationService.t('showcase.otp_code');
  }

  onChange: (val: string) => void = () => {};
  onTouched: () => void = () => {};

  ngAfterViewInit(): void {
    this.isInitialized = true;
    if (this.autoFocus && !this.disabled && !this.readonly) {
      setTimeout(() => this.focusInput(), 100);
    }
  }

  triggerErrorShake(): void {
    if (this.disabled) return;
    if (this.shakeTimer) clearTimeout(this.shakeTimer);
    if (this.shakeResetTimer) clearTimeout(this.shakeResetTimer);

    if (this.isShakingSignal()) {
      this.isShakingSignal.set(false);
      this.shakeResetTimer = setTimeout(() => {
        this.isShakingSignal.set(true);
        this.scheduleShakeEnd();
      }, 0);
      return;
    }

    this.isShakingSignal.set(true);
    this.scheduleShakeEnd();
  }

  writeValue(val: string | null | undefined): void {
    const sanitized = this.cleanValue(val || '');
    this.valueSignal.set(sanitized);
    this.updateFocusedIndexAfterValueChange(sanitized.length);
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  focusInput(): void {
    if (this.disabled || this.readonly) return;
    if (this.hiddenInputRef?.nativeElement) {
      this.hiddenInputRef.nativeElement.focus();
      this.syncSelection();
    }
  }

  onSlotClick(index: number): void {
    if (this.disabled || this.readonly) return;
    const currentLen = this.valueSignal().length;
    const targetIndex = Math.min(index, currentLen);
    this.focusedIndexSignal.set(targetIndex);
    this.focusInput();
  }

  onInputFocus(): void {
    if (this.disabled || this.readonly) return;
    this.isFocusedSignal.set(true);
    const currentLen = this.valueSignal().length;
    const targetIndex = Math.min(this.focusedIndexSignal(), currentLen);
    this.focusedIndexSignal.set(targetIndex);
    this.syncSelection();
  }

  onInputBlur(): void {
    this.isFocusedSignal.set(false);
    this.onTouched();
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const rawVal = input.value;
    const cleaned = this.cleanValue(rawVal);

    this.updateValue(cleaned);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled || this.readonly) return;

    const key = event.key;
    const currentVal = this.valueSignal();
    const curIdx = this.focusedIndexSignal();

    if (key === 'ArrowLeft') {
      event.preventDefault();
      if (curIdx > 0) {
        this.focusedIndexSignal.set(curIdx - 1);
        this.syncSelection();
      }
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      if (curIdx < Math.min(currentVal.length, this.length - 1)) {
        this.focusedIndexSignal.set(curIdx + 1);
        this.syncSelection();
      }
    } else if (key === 'Backspace') {
      if (currentVal.length > 0 && curIdx > 0 && curIdx === currentVal.length) {
        const newVal = currentVal.slice(0, -1);
        this.updateValue(newVal);
      }
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    if (this.disabled || this.readonly) return;

    const pastedData = event.clipboardData?.getData('text') || '';
    const cleaned = this.cleanValue(pastedData);
    if (cleaned) {
      this.updateValue(cleaned);
    }
  }

  getSlotChar(index: number): string {
    const val = this.valueSignal();
    if (index < val.length) {
      return this.maskSignal() ? '●' : val[index];
    }
    return '';
  }

  getCharAnimationDelay(index: number): number {
    return this.pasteDelaysSignal()[index] ?? 0;
  }

  getWaveAnimationDelay(index: number): number {
    return this.isCompletedWaveSignal() ? this.waveBaseDelayMs + index * 45 : 0;
  }

  hasValueAt(index: number): boolean {
    return index < this.valueSignal().length;
  }

  isSlotFocused(index: number): boolean {
    return this.isFocusedSignal() && this.focusedIndexSignal() === index;
  }

  isCaretVisible(index: number): boolean {
    return this.isSlotFocused(index) && !this.hasValueAt(index);
  }

  shouldShowSeparatorAfter(index: number): boolean {
    if (!this.showSeparator || this.groupSize <= 0) return false;
    return (index + 1) % this.groupSize === 0 && index < this.length - 1;
  }

  private cleanValue(val: string): string {
    if (!val) return '';
    let filtered = val;
    if (this.type === 'numeric') {
      filtered = val.replace(/[^0-9]/g, '');
    } else if (this.type === 'alphanumeric') {
      filtered = val.replace(/[^a-zA-Z0-9]/g, '');
    }
    return filtered.slice(0, this.length);
  }

  private updateValue(newVal: string): void {
    const prevVal = this.valueSignal();
    const addedCount = newVal.length - prevVal.length;
    const isBulkInsert = addedCount > 1;

    if (isBulkInsert) {
      const delays: Record<number, number> = {};
      let order = 0;
      for (let i = 0; i < newVal.length; i++) {
        if (i >= prevVal.length || newVal[i] !== prevVal[i]) {
          delays[i] = Math.min(order * 35, 210);
          order++;
        }
      }
      this.schedulePasteDelays(delays, order);
    } else {
      this.clearPasteDelays();
    }

    this.valueSignal.set(newVal);

    if (this.hiddenInputRef?.nativeElement) {
      this.hiddenInputRef.nativeElement.value = newVal;
    }

    this.updateFocusedIndexAfterValueChange(newVal.length);

    if (newVal !== prevVal) {
      this.onChange(newVal);
      this.valueChange.emit(newVal);

      if (newVal.length === this.length) {
        if (!this._invalid && !this.disabled) {
          this.triggerSuccessWave(isBulkInsert ? Math.min(addedCount * 30, 160) : 30);
        }
        this.completed.emit(newVal);
      } else if (this.isCompletedWaveSignal()) {
        this.isCompletedWaveSignal.set(false);
        if (this.waveTimer) clearTimeout(this.waveTimer);
      }
    }
  }

  private scheduleShakeEnd(): void {
    this.shakeTimer = setTimeout(() => {
      this.isShakingSignal.set(false);
      this.shakeTimer = null;
    }, 400);
  }

  private triggerSuccessWave(baseDelayMs: number): void {
    if (this.waveTimer) clearTimeout(this.waveTimer);
    this.waveBaseDelayMs = baseDelayMs;
    this.isCompletedWaveSignal.set(true);
    const totalDuration = baseDelayMs + this.length * 45 + 460;
    this.waveTimer = setTimeout(() => {
      this.isCompletedWaveSignal.set(false);
      this.waveTimer = null;
    }, totalDuration);
  }

  private cancelSuccessWave(): void {
    if (this.waveTimer) {
      clearTimeout(this.waveTimer);
      this.waveTimer = null;
    }
    if (this.isCompletedWaveSignal()) {
      this.isCompletedWaveSignal.set(false);
    }
  }

  private schedulePasteDelays(delays: Record<number, number>, count: number): void {
    if (this.pasteTimer) clearTimeout(this.pasteTimer);
    this.pasteDelaysSignal.set(delays);
    this.pasteTimer = setTimeout(() => {
      this.pasteDelaysSignal.set({});
      this.pasteTimer = null;
    }, Math.min(count * 35, 210) + 220);
  }

  private clearPasteDelays(): void {
    if (this.pasteTimer) {
      clearTimeout(this.pasteTimer);
      this.pasteTimer = null;
    }
    if (Object.keys(this.pasteDelaysSignal()).length > 0) {
      this.pasteDelaysSignal.set({});
    }
  }

  private clearTimers(): void {
    if (this.shakeTimer) clearTimeout(this.shakeTimer);
    if (this.shakeResetTimer) clearTimeout(this.shakeResetTimer);
    if (this.waveTimer) clearTimeout(this.waveTimer);
    if (this.pasteTimer) clearTimeout(this.pasteTimer);
  }

  private updateFocusedIndexAfterValueChange(length: number): void {
    const nextIndex = Math.min(length, this.length - 1);
    this.focusedIndexSignal.set(nextIndex);
    this.syncSelection();
  }

  private syncSelection(): void {
    setTimeout(() => {
      if (this.hiddenInputRef?.nativeElement && this.isFocusedSignal()) {
        const idx = this.focusedIndexSignal();
        try {
          this.hiddenInputRef.nativeElement.setSelectionRange(idx, idx);
        } catch {}
      }
    }, 0);
  }
}

