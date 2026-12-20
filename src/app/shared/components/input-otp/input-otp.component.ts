import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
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
  host: { class: 'block max-w-full' },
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
  @Input() set length(val: number) {
    const next = Math.max(1, Math.floor(Number(val) || 1));
    if (next === this.lengthSignal()) return;
    this.lengthSignal.set(next);
    const resized = Array.from({ length: next }, (_, i) => this.slotsStateSignal()[i] ?? '');
    this.slotsStateSignal.set(resized);
    this.focusedIndexSignal.update((idx) => Math.min(idx, next - 1));
  }
  get length(): number {
    return this.lengthSignal();
  }

  @Input() groupSize: number = 3;
  @Input() showSeparator: boolean = true;
  @Input() set mask(val: boolean) {
    this.maskSignal.set(Boolean(val));
  }
  get mask(): boolean {
    return this.maskSignal();
  }
  @Input() type: OtpInputType = 'numeric';
  @Input() uppercase: boolean = false;
  @Input() set disabled(val: boolean) {
    const next = Boolean(val);
    this.disabledSignal.set(next);
    if (next) {
      this.isFocusedSignal.set(false);
      this.isAllSelectedSignal.set(false);
      this.hoveredIndexSignal.set(null);
    }
  }
  get disabled(): boolean {
    return this.disabledSignal();
  }
  @Input() set readonly(val: boolean) {
    const next = Boolean(val);
    this.readonlySignal.set(next);
    if (next) {
      this.hoveredIndexSignal.set(null);
    }
  }
  get readonly(): boolean {
    return this.readonlySignal();
  }
  @Input() set invalid(val: boolean) {
    const next = Boolean(val);
    const shouldShake = this.isInitialized && !this.invalidSignal() && next && !this.disabled;
    this.invalidSignal.set(next);
    if (next) {
      this.cancelSuccessWave();
    }
    if (shouldShake) {
      this.triggerErrorShake();
    }
  }
  get invalid(): boolean {
    return this.invalidSignal();
  }
  @Input() size: OtpInputSize = 'md';
  @Input() autoFocus: boolean = false;
  @Input() placeholder: string = '';
  @Input() ariaLabel: string = '';
  @Input() ariaDescribedBy: string | null = null;

  @Output() valueChange = new EventEmitter<string>();
  @Output() completed = new EventEmitter<string>();

  @ViewChild('hiddenInput') hiddenInputRef!: ElementRef<HTMLInputElement>;
  @ViewChildren('slotEl') slotEls!: QueryList<ElementRef<HTMLElement>>;

  private readonly lengthSignal = signal<number>(6);
  private readonly slotsStateSignal = signal<string[]>(Array.from({ length: 6 }, () => ''));
  private readonly disabledSignal = signal<boolean>(false);
  private readonly readonlySignal = signal<boolean>(false);

  readonly valueSignal = computed(() => this.slotsStateSignal().join(''));
  readonly maskSignal = signal<boolean>(false);
  readonly isFocusedSignal = signal<boolean>(false);
  readonly focusedIndexSignal = signal<number>(0);
  readonly isAllSelectedSignal = signal<boolean>(false);
  readonly hoveredIndexSignal = signal<number | null>(null);
  readonly isShakingSignal = signal<boolean>(false);
  readonly isCompletedWaveSignal = signal<boolean>(false);
  readonly pasteDelaysSignal = signal<Record<number, number>>({});
  readonly charVersionsSignal = signal<Record<number, number>>({});
  readonly slotsSignal = computed(() => Array.from({ length: this.lengthSignal() }, (_, i) => i));

  private readonly translationService = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly invalidSignal = signal<boolean>(false);
  private isInitialized = false;
  private isComposing = false;
  private waveBaseDelayMs = 30;
  private shakeTimer: ReturnType<typeof setTimeout> | null = null;
  private shakeResetTimer: ReturnType<typeof setTimeout> | null = null;
  private waveTimer: ReturnType<typeof setTimeout> | null = null;
  private pasteTimer: ReturnType<typeof setTimeout> | null = null;
  private autoFocusTimer: ReturnType<typeof setTimeout> | null = null;
  private selectionTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  get effectiveAriaLabel(): string {
    return this.ariaLabel || this.translationService.t('showcase.otp_code');
  }

  get effectiveAutocomplete(): string {
    if (this.maskSignal()) return 'off';
    return this.type === 'numeric' ? 'one-time-code' : 'off';
  }

  get inputTabIndex(): number {
    return this.disabled ? -1 : 0;
  }

  onChange: (val: string) => void = () => {};
  onTouched: () => void = () => {};

  ngAfterViewInit(): void {
    this.isInitialized = true;
    this.syncInputElement();
    if (this.autoFocus && !this.disabled && !this.readonly) {
      this.autoFocusTimer = setTimeout(() => {
        this.autoFocusTimer = null;
        this.focusInput();
      }, 100);
    }
  }

  triggerErrorShake(): void {
    if (this.disabled) return;
    if (this.shakeTimer) clearTimeout(this.shakeTimer);
    if (this.shakeResetTimer) clearTimeout(this.shakeResetTimer);

    if (this.isShakingSignal()) {
      this.isShakingSignal.set(false);
      this.shakeResetTimer = setTimeout(() => {
        this.shakeResetTimer = null;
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
    if (sanitized === this.valueSignal()) {
      return;
    }
    const prevSlots = this.slotsStateSignal();
    const nextSlots = this.buildSlotsFromString(sanitized);
    this.bumpChangedCharVersions(prevSlots, nextSlots);
    this.slotsStateSignal.set(nextSlots);
    this.isAllSelectedSignal.set(false);
    this.focusedIndexSignal.set(this.getInitialFocusIndex(nextSlots));
    this.syncInputElement();
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (isDisabled) {
      this.isFocusedSignal.set(false);
      this.isAllSelectedSignal.set(false);
      this.hoveredIndexSignal.set(null);
    }
  }

  focusInput(): void {
    if (this.disabled) return;
    if (this.hiddenInputRef?.nativeElement) {
      this.hiddenInputRef.nativeElement.focus();
      this.scheduleSelectionSync();
    }
  }

  onOverlayClick(event: MouseEvent): void {
    if (this.disabled) return;
    const slotIndex = this.resolveSlotIndexFromPoint(event.clientX);
    this.onSlotClick(slotIndex);
  }

  onOverlayMouseMove(event: MouseEvent): void {
    if (this.disabled || this.readonly) {
      this.hoveredIndexSignal.set(null);
      return;
    }
    const slotIndex = this.resolveSlotIndexFromPoint(event.clientX);
    if (this.hoveredIndexSignal() !== slotIndex) {
      this.hoveredIndexSignal.set(slotIndex);
    }
  }

  onOverlayMouseLeave(): void {
    this.hoveredIndexSignal.set(null);
  }

  onSlotClick(index: number): void {
    if (this.disabled) return;
    this.isAllSelectedSignal.set(false);
    if (this.readonly) {
      this.focusInput();
      return;
    }
    const maxSelectable = this.getMaxSelectableIndex(this.slotsStateSignal());
    const targetIndex = Math.max(0, Math.min(index, maxSelectable));
    this.focusedIndexSignal.set(targetIndex);
    this.focusInput();
  }

  onInputFocus(): void {
    if (this.disabled) return;
    this.isFocusedSignal.set(true);
    const maxSelectable = this.getMaxSelectableIndex(this.slotsStateSignal());
    const targetIndex = Math.max(0, Math.min(this.focusedIndexSignal(), maxSelectable));
    this.focusedIndexSignal.set(targetIndex);
    this.scheduleSelectionSync();
  }

  onInputBlur(): void {
    this.isFocusedSignal.set(false);
    this.isAllSelectedSignal.set(false);
    this.isComposing = false;
    this.onTouched();
  }

  onCompositionStart(): void {
    this.isComposing = true;
  }

  onCompositionEnd(event: CompositionEvent): void {
    this.isComposing = false;
    if (this.disabled || this.readonly) {
      this.syncInputElement();
      return;
    }
    const committed = this.cleanValue(event.data || '');
    if (committed) {
      this.insertTextAtCursor(committed);
    } else {
      this.syncInputElement();
    }
  }

  onBeforeInput(event: Event): void {
    if (this.disabled || this.readonly || this.isComposing) return;
    const inputEvent = event as InputEvent;
    const inputType = inputEvent.inputType;

    if (inputType === 'deleteContentBackward') {
      event.preventDefault();
      this.handleBackspace();
      return;
    }

    if (inputType === 'deleteContentForward') {
      event.preventDefault();
      this.handleDelete();
      return;
    }

    if (inputType === 'insertText' && inputEvent.data) {
      event.preventDefault();
      const cleaned = this.cleanValue(inputEvent.data);
      if (cleaned) {
        this.insertTextAtCursor(cleaned);
      } else {
        this.syncInputElement();
      }
    }
  }

  onInputChange(event: Event): void {
    if (this.disabled || this.readonly || this.isComposing) return;
    const input = event.target as HTMLInputElement;
    const rawVal = input.value;
    const cleaned = this.cleanValue(rawVal);

    if (cleaned === this.valueSignal()) {
      this.syncInputElement();
      return;
    }

    if (cleaned.length === 0) {
      this.clearAllSlots();
      return;
    }

    if (cleaned.length >= this.lengthSignal()) {
      this.replaceAllSlots(cleaned);
      return;
    }

    const prevSlots = this.slotsStateSignal();
    const prevVal = prevSlots.join('');
    if (cleaned.length === prevVal.length + 1) {
      const insertedChar = this.findInsertedChar(prevVal, cleaned);
      if (insertedChar) {
        this.insertTextAtCursor(insertedChar);
        return;
      }
    }

    this.replaceAllSlots(cleaned);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled) return;

    const key = event.key;
    if (this.isComposing || key === 'Process') {
      return;
    }

    const isMetaOrCtrl = event.ctrlKey || event.metaKey;

    if (isMetaOrCtrl && key.toLowerCase() === 'a') {
      event.preventDefault();
      if (this.valueSignal().length > 0) {
        this.isAllSelectedSignal.set(true);
        this.scheduleSelectionSync(true);
      }
      return;
    }

    if (isMetaOrCtrl || event.altKey) {
      return;
    }

    if (key === 'ArrowLeft') {
      event.preventDefault();
      this.isAllSelectedSignal.set(false);
      const curIdx = this.focusedIndexSignal();
      if (curIdx > 0) {
        this.focusedIndexSignal.set(curIdx - 1);
        this.scheduleSelectionSync();
      }
      return;
    }

    if (key === 'ArrowRight') {
      event.preventDefault();
      this.isAllSelectedSignal.set(false);
      const curIdx = this.focusedIndexSignal();
      const maxSelectable = this.getMaxSelectableIndex(this.slotsStateSignal());
      if (curIdx < maxSelectable) {
        this.focusedIndexSignal.set(curIdx + 1);
        this.scheduleSelectionSync();
      }
      return;
    }

    if (key === 'Home') {
      event.preventDefault();
      this.isAllSelectedSignal.set(false);
      this.focusedIndexSignal.set(0);
      this.scheduleSelectionSync();
      return;
    }

    if (key === 'End') {
      event.preventDefault();
      this.isAllSelectedSignal.set(false);
      this.focusedIndexSignal.set(this.getMaxSelectableIndex(this.slotsStateSignal()));
      this.scheduleSelectionSync();
      return;
    }

    if (this.readonly) return;

    if (key === 'Backspace') {
      event.preventDefault();
      this.handleBackspace();
      return;
    }

    if (key === 'Delete') {
      event.preventDefault();
      this.handleDelete();
      return;
    }

    if (key.length === 1) {
      event.preventDefault();
      const cleaned = this.cleanValue(key);
      if (cleaned) {
        this.insertTextAtCursor(cleaned);
      }
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    if (this.disabled || this.readonly) return;

    const pastedData = event.clipboardData?.getData('text') || '';
    const cleaned = this.cleanValue(pastedData);
    if (!cleaned) return;

    if (this.isAllSelectedSignal() || cleaned.length >= this.lengthSignal()) {
      this.replaceAllSlots(cleaned);
      return;
    }

    this.insertTextAtCursor(cleaned);
  }

  getSlotChar(index: number): string {
    const char = this.slotsStateSignal()[index] ?? '';
    if (!char) return '';
    return this.maskSignal() ? '●' : char;
  }

  getCharAnimationDelay(index: number): number {
    return this.pasteDelaysSignal()[index] ?? 0;
  }

  getCharVersion(index: number): number {
    return this.charVersionsSignal()[index] ?? 0;
  }

  isCharSlotParityEven(index: number): boolean {
    const version = this.charVersionsSignal()[index] ?? 0;
    const maskOffset = this.maskSignal() ? 1 : 0;
    return (version + maskOffset) % 2 === 0;
  }

  getWaveAnimationDelay(index: number): number {
    return this.isCompletedWaveSignal() ? this.waveBaseDelayMs + index * 45 : 0;
  }

  hasValueAt(index: number): boolean {
    return Boolean(this.slotsStateSignal()[index]);
  }

  isSlotFocused(index: number): boolean {
    return this.isFocusedSignal() && !this.disabled && !this.readonly && this.focusedIndexSignal() === index;
  }

  isSlotSelected(index: number): boolean {
    return this.isFocusedSignal() && this.isAllSelectedSignal() && this.hasValueAt(index);
  }

  isSlotHovered(index: number): boolean {
    return !this.disabled && !this.readonly && this.hoveredIndexSignal() === index;
  }

  isCaretVisible(index: number): boolean {
    return this.isSlotFocused(index) && !this.hasValueAt(index) && !this.isAllSelectedSignal();
  }

  isFilledCursorVisible(index: number): boolean {
    return this.isSlotFocused(index) && this.hasValueAt(index) && !this.isAllSelectedSignal();
  }

  shouldShowSeparatorAfter(index: number): boolean {
    if (!this.showSeparator || this.groupSize <= 0) return false;
    return (index + 1) % this.groupSize === 0 && index < this.lengthSignal() - 1;
  }

  getSlotClasses(index: number): string {
    const sizeClasses =
      this.size === 'sm'
        ? 'w-7.5 h-7.5 text-xs xs:w-8 xs:h-8 sm:w-9 sm:h-9 sm:text-sm rounded-[7px] xs:rounded-[8px] sm:rounded-[10px]'
        : this.size === 'lg'
          ? 'w-9.5 h-9.5 text-sm xs:w-11 xs:h-11 sm:w-13 sm:h-13 md:w-14 md:h-14 sm:text-xl rounded-[10px] xs:rounded-[12px] sm:rounded-[14px]'
          : 'w-8.5 h-8.5 text-xs xs:w-9.5 xs:h-9.5 sm:w-11 sm:h-11 md:w-12 md:h-12 sm:text-base rounded-[9px] xs:rounded-[10px] sm:rounded-[12px]';

    if (this.disabled) {
      return `${sizeClasses} border-slate-200/60 dark:border-slate-800/60 opacity-50 bg-slate-100 dark:bg-slate-950/20 text-slate-400 dark:text-slate-500 shadow-none`;
    }

    const active = this.isSlotFocused(index) || this.isSlotSelected(index);

    if (this.invalid) {
      return active
        ? `${sizeClasses} border-rose-500 dark:border-rose-400 text-rose-700 dark:text-rose-300 bg-rose-50/80 dark:bg-rose-950/45 ring-4 ring-rose-500/30 z-20 scale-[1.05] -translate-y-0.5 shadow-md shadow-rose-500/15`
        : `${sizeClasses} border-rose-500 dark:border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-50/40 dark:bg-rose-950/25 ring-2 ring-rose-500/20 z-10`;
    }

    if (this.readonly) {
      return `${sizeClasses} border-dashed border-slate-300/80 dark:border-slate-700/80 bg-slate-100/70 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 shadow-none`;
    }

    if (active) {
      return `${sizeClasses} border-[var(--color-primary)] ring-4 ring-[var(--color-primary)]/20 bg-[var(--color-primary)]/10 text-slate-900 dark:text-white z-10 scale-[1.05] -translate-y-0.5 shadow-md shadow-[var(--color-primary)]/15`;
    }

    if (this.isSlotHovered(index)) {
      return `${sizeClasses} border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-slate-900 dark:text-slate-100`;
    }

    return `${sizeClasses} bg-slate-100 dark:bg-slate-950/40 text-slate-900 dark:text-slate-100 border-slate-200/40 dark:border-slate-800/40`;
  }

  private handleBackspace(): void {
    if (this.isAllSelectedSignal()) {
      this.clearAllSlots();
      return;
    }

    const prevSlots = [...this.slotsStateSignal()];
    const curIdx = this.focusedIndexSignal();

    if (prevSlots[curIdx]) {
      prevSlots[curIdx] = '';
      this.commitSlots(prevSlots, curIdx, false);
      return;
    }

    let targetIdx = curIdx - 1;
    while (targetIdx >= 0 && !prevSlots[targetIdx]) {
      targetIdx--;
    }

    if (targetIdx >= 0) {
      prevSlots[targetIdx] = '';
      this.commitSlots(prevSlots, targetIdx, false);
    }
  }

  private handleDelete(): void {
    if (this.isAllSelectedSignal()) {
      this.clearAllSlots();
      return;
    }

    const prevSlots = [...this.slotsStateSignal()];
    const curIdx = this.focusedIndexSignal();

    if (prevSlots[curIdx]) {
      prevSlots[curIdx] = '';
      this.commitSlots(prevSlots, curIdx, false);
    }
  }

  private clearAllSlots(): void {
    const empty = this.buildSlotsFromString('');
    this.isAllSelectedSignal.set(false);
    this.commitSlots(empty, 0, false);
  }

  private replaceAllSlots(text: string): void {
    const cleaned = this.cleanValue(text);
    const nextSlots = this.buildSlotsFromString(cleaned);
    const nextFocus = Math.min(cleaned.length, this.lengthSignal() - 1);
    const isBulk = cleaned.length > 1;
    this.isAllSelectedSignal.set(false);
    this.commitSlots(nextSlots, nextFocus, isBulk, isBulk ? 0 : undefined);
  }

  private insertTextAtCursor(text: string): void {
    const cleaned = this.cleanValue(text);
    if (!cleaned) return;

    if (this.isAllSelectedSignal()) {
      this.replaceAllSlots(cleaned);
      return;
    }

    const prevSlots = [...this.slotsStateSignal()];
    const len = this.lengthSignal();
    const startIdx = Math.max(0, Math.min(this.focusedIndexSignal(), len - 1));
    const available = len - startIdx;
    const toInsert = cleaned.slice(0, available);

    const nextSlots = [...prevSlots];
    for (let i = 0; i < toInsert.length; i++) {
      nextSlots[startIdx + i] = toInsert[i];
    }

    const nextFocus = Math.min(startIdx + toInsert.length, len - 1);
    const isBulk = toInsert.length > 1;
    this.commitSlots(nextSlots, nextFocus, isBulk, isBulk ? startIdx : undefined);
  }

  private commitSlots(
    nextSlots: string[],
    nextFocusIndex: number,
    isBulkInsert: boolean,
    bulkStartIndex: number = 0
  ): void {
    const prevSlots = this.slotsStateSignal();
    const prevVal = prevSlots.join('');
    const newVal = nextSlots.join('');
    const isComplete = nextSlots.every((c) => Boolean(c));

    if (isBulkInsert) {
      const delays: Record<number, number> = {};
      let order = 0;
      for (let i = bulkStartIndex; i < nextSlots.length; i++) {
        if (nextSlots[i] && nextSlots[i] !== prevSlots[i]) {
          delays[i] = Math.min(order * 35, 210);
          order++;
        }
      }
      if (order > 0) {
        this.schedulePasteDelays(delays, order);
      }
    } else {
      this.clearPasteDelays();
    }

    this.bumpChangedCharVersions(prevSlots, nextSlots);
    this.slotsStateSignal.set(nextSlots);
    this.focusedIndexSignal.set(Math.max(0, Math.min(nextFocusIndex, this.lengthSignal() - 1)));
    this.syncInputElement();
    this.scheduleSelectionSync();

    if (newVal !== prevVal) {
      this.onChange(newVal);
      this.valueChange.emit(newVal);

      if (isComplete) {
        if (!this.invalidSignal() && !this.disabled) {
          const insertedCount = isBulkInsert ? Object.keys(this.pasteDelaysSignal()).length : 1;
          this.triggerSuccessWave(isBulkInsert ? Math.min(insertedCount * 30, 160) : 30);
        }
        this.completed.emit(newVal);
      } else if (this.isCompletedWaveSignal()) {
        this.cancelSuccessWave();
      }
    }
  }

  private cleanValue(val: string): string {
    if (!val) return '';
    let filtered = val;
    if (this.type === 'numeric') {
      filtered = val.replace(/[^0-9]/g, '');
    } else if (this.type === 'alphanumeric') {
      filtered = val.replace(/[^a-zA-Z0-9]/g, '');
    }
    if (this.uppercase) {
      filtered = filtered.toUpperCase();
    }
    return filtered.slice(0, this.lengthSignal());
  }

  private buildSlotsFromString(val: string): string[] {
    const len = this.lengthSignal();
    return Array.from({ length: len }, (_, i) => val[i] ?? '');
  }

  private getLastFilledIndex(slots: string[]): number {
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i]) return i;
    }
    return -1;
  }

  private getMaxSelectableIndex(slots: string[]): number {
    const lastFilled = this.getLastFilledIndex(slots);
    return Math.min(lastFilled + 1, this.lengthSignal() - 1);
  }

  private getInitialFocusIndex(slots: string[]): number {
    return this.getMaxSelectableIndex(slots);
  }

  private findInsertedChar(prev: string, next: string): string | null {
    for (let i = 0; i < next.length; i++) {
      if (prev[i] !== next[i]) {
        return next[i];
      }
    }
    return null;
  }

  private resolveSlotIndexFromPoint(clientX: number): number {
    const elements = this.slotEls?.toArray();
    if (!elements || elements.length === 0) {
      return this.focusedIndexSignal();
    }

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < elements.length; i++) {
      const rect = elements[i].nativeElement.getBoundingClientRect();
      if (clientX >= rect.left && clientX <= rect.right) {
        return i;
      }
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(clientX - center);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestIndex = i;
      }
    }

    return closestIndex;
  }

  private syncInputElement(): void {
    const el = this.hiddenInputRef?.nativeElement;
    if (!el) return;
    const val = this.valueSignal();
    if (el.value !== val) {
      el.value = val;
    }
  }

  private scheduleSelectionSync(selectAll: boolean = false): void {
    if (this.selectionTimer) {
      clearTimeout(this.selectionTimer);
      this.selectionTimer = null;
    }
    this.selectionTimer = setTimeout(() => {
      this.selectionTimer = null;
      const el = this.hiddenInputRef?.nativeElement;
      if (!el || !this.isFocusedSignal()) return;
      try {
        if (selectAll || this.isAllSelectedSignal()) {
          el.setSelectionRange(0, el.value.length);
        } else {
          const pos = el.value.length;
          el.setSelectionRange(pos, pos);
        }
      } catch {}
    }, 0);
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
    const totalDuration = baseDelayMs + this.lengthSignal() * 45 + 600;
    this.waveTimer = setTimeout(() => {
      this.isCompletedWaveSignal.set(false);
      this.waveTimer = null;
    }, totalDuration);
  }

  private bumpChangedCharVersions(prevSlots: string[], nextSlots: string[]): void {
    let changed = false;
    const nextVersions = { ...this.charVersionsSignal() };
    for (let i = 0; i < nextSlots.length; i++) {
      if (nextSlots[i] && nextSlots[i] !== prevSlots[i]) {
        nextVersions[i] = (nextVersions[i] ?? 0) + 1;
        changed = true;
      }
    }
    if (changed) {
      this.charVersionsSignal.set(nextVersions);
    }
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
    }, Math.min(count * 35, 210) + 460);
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
    if (this.autoFocusTimer) clearTimeout(this.autoFocusTimer);
    if (this.selectionTimer) clearTimeout(this.selectionTimer);
  }
}
