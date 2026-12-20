import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  TemplateRef,
  ViewContainerRef,
  EmbeddedViewRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnDestroy,
  NgZone,
  inject,
  signal,
  effect,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-time-picker-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './time-picker-field.component.html',
  styles: [
    `
      .time-col-scroll::-webkit-scrollbar {
        width: 4px;
      }
      .time-col-scroll::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
      .time-col-scroll::-webkit-scrollbar-track {
        background: transparent;
      }
      .time-col-scroll::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.28);
        border-radius: 9999px;
      }
      .time-col-scroll:hover::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.5);
      }
    `,
  ],
  host: {
    class: 'block',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class TimePickerFieldComponent implements OnDestroy {
  private static readonly activeInstanceId = signal<string | null>(null);

  private readonly vcr = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  public readonly instanceId = 'time_picker_' + Math.random().toString(36).substring(2, 9);

  @ViewChild('triggerContainer') triggerContainer?: ElementRef<HTMLDivElement>;
  @ViewChild('hourInput') hourInput?: ElementRef<HTMLInputElement>;
  @ViewChild('minuteInput') minuteInput?: ElementRef<HTMLInputElement>;
  @ViewChild('panelTemplate') panelTemplate?: TemplateRef<unknown>;
  @ViewChild('hourList') hourList?: ElementRef<HTMLDivElement>;
  @ViewChild('minuteList') minuteList?: ElementRef<HTMLDivElement>;

  private _hour = '00';
  private _minute = '00';

  @Input() set hour(val: string | number) {
    const normalized = this.clampAndPad(val, 23, '00');
    if (normalized === this._hour) return;
    this._hour = normalized;
    this.hourDraft.set(normalized);
    this.cdr.markForCheck();
    this.portalRef?.detectChanges();
  }
  get hour(): string {
    return this._hour;
  }

  @Input() set minute(val: string | number) {
    const normalized = this.clampAndPad(val, 59, '00');
    if (normalized === this._minute) return;
    this._minute = normalized;
    this.minuteDraft.set(normalized);
    this.cdr.markForCheck();
    this.portalRef?.detectChanges();
  }
  get minute(): string {
    return this._minute;
  }

  @Input() disabled = false;
  @Input() compact = false;

  @Output() hourChange = new EventEmitter<string>();
  @Output() minuteChange = new EventEmitter<string>();

  public readonly hourDraft = signal<string>('00');
  public readonly minuteDraft = signal<string>('00');
  public readonly isFocused = signal<boolean>(false);
  public readonly isOpen = signal<boolean>(false);
  public readonly isClosing = signal<boolean>(false);
  public readonly resolvedPlacement = signal<'top' | 'bottom'>('bottom');
  public readonly panelStyle = signal<{ [key: string]: string }>({
    top: '-9999px',
    left: '-9999px',
  });

  public readonly hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  public readonly minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  private portalRef: EmbeddedViewRef<unknown> | null = null;
  private portalEl: HTMLElement | null = null;
  private exitCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollListener: ((e: Event) => void) | null = null;
  private resizeListener: (() => void) | null = null;
  private rafId: number | null = null;

  private readonly syncActiveInstance = effect(() => {
    const activeId = TimePickerFieldComponent.activeInstanceId();
    if (this.isOpen() && activeId !== this.instanceId) {
      this.close(false);
    }
  });

  public get formattedHour(): string {
    return this._hour;
  }

  public get formattedMinute(): string {
    return this._minute;
  }

  ngOnDestroy(): void {
    this.clearExitTimer();
    this.teardownListeners();
    this.destroyPortal();
    if (TimePickerFieldComponent.activeInstanceId() === this.instanceId) {
      TimePickerFieldComponent.activeInstanceId.set(null);
    }
  }

  public toggleOpen(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.disabled) return;
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  public open(): void {
    if (this.disabled) return;
    if (this.isOpen() && !this.isClosing()) return;
    this.clearExitTimer();
    this.isClosing.set(false);
    TimePickerFieldComponent.activeInstanceId.set(this.instanceId);
    this.isOpen.set(true);
    this.createPortal();
    this.updatePanelPosition();
    this.attachListeners();
    this.cdr.markForCheck();
    this.scheduleScrollToSelected();
  }

  public commitPendingDraft(): void {
    this.commitDraftIfNeeded('hour');
    this.commitDraftIfNeeded('minute');
  }

  public close(clearActive = true): void {
    this.commitPendingDraft();
    if (!this.isOpen() && !this.portalRef) return;
    if (this.isClosing()) return;
    this.isOpen.set(false);
    this.teardownListeners();
    if (clearActive && TimePickerFieldComponent.activeInstanceId() === this.instanceId) {
      TimePickerFieldComponent.activeInstanceId.set(null);
    }
    if (this.portalRef) {
      this.isClosing.set(true);
      this.portalRef.detectChanges();
      this.exitCloseTimer = setTimeout(() => {
        this.exitCloseTimer = null;
        this.isClosing.set(false);
        this.destroyPortal();
        this.cdr.markForCheck();
      }, 120);
    } else {
      this.destroyPortal();
    }
    this.cdr.markForCheck();
  }

  private clearExitTimer(): void {
    if (this.exitCloseTimer !== null) {
      clearTimeout(this.exitCloseTimer);
      this.exitCloseTimer = null;
    }
  }

  public onFieldClick(event: Event): void {
    event.stopPropagation();
  }

  public onInputFocus(type: 'hour' | 'minute', event: FocusEvent): void {
    if (this.disabled) return;
    this.isFocused.set(true);
    const inputEl = event.target as HTMLInputElement | null;
    if (inputEl) {
      inputEl.select();
    }
    this.cdr.markForCheck();
  }

  public onInputBlur(type: 'hour' | 'minute', event: FocusEvent): void {
    this.commitDraftIfNeeded(type);
    const related = event.relatedTarget as Node | null;
    const stillInside =
      related &&
      (this.triggerContainer?.nativeElement.contains(related) || this.portalEl?.contains(related));
    if (!stillInside) {
      this.isFocused.set(false);
    }
    this.cdr.markForCheck();
  }

  public onTimeInput(type: 'hour' | 'minute', event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const digitsOnly = (inputEl.value || '').replace(/\D/g, '').slice(0, 2);
    const maxVal = type === 'hour' ? 23 : 59;

    if (digitsOnly.length === 2) {
      const clamped = this.clampAndPad(digitsOnly, maxVal, '00');
      inputEl.value = clamped;
      this.applyPartValue(type, clamped, true);
      if (type === 'hour') {
        this.focusInput('minute');
      }
    } else {
      inputEl.value = digitsOnly;
      if (type === 'hour') {
        this.hourDraft.set(digitsOnly);
      } else {
        this.minuteDraft.set(digitsOnly);
      }
      if (digitsOnly.length === 1) {
        const padded = this.clampAndPad(digitsOnly, maxVal, '00');
        this.applyPartValue(type, padded, false);
      }
    }
    this.cdr.markForCheck();
  }

  public onTimePaste(type: 'hour' | 'minute', event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text')?.trim() ?? '';
    if (!text) return;

    const sepMatch = text.match(/^(\d{1,2})\s*[:hH.]\s*(\d{1,2})$/);
    if (sepMatch) {
      event.preventDefault();
      const h = this.clampAndPad(sepMatch[1], 23, this._hour);
      const m = this.clampAndPad(sepMatch[2], 59, this._minute);
      this.applyPartValue('hour', h, true);
      this.applyPartValue('minute', m, true);
      if (this.hourInput?.nativeElement) this.hourInput.nativeElement.value = h;
      if (this.minuteInput?.nativeElement) this.minuteInput.nativeElement.value = m;
      this.cdr.markForCheck();
      return;
    }

    const compactMatch = text.match(/^(\d{2})(\d{2})$/);
    if (compactMatch) {
      event.preventDefault();
      const h = this.clampAndPad(compactMatch[1], 23, this._hour);
      const m = this.clampAndPad(compactMatch[2], 59, this._minute);
      this.applyPartValue('hour', h, true);
      this.applyPartValue('minute', m, true);
      if (this.hourInput?.nativeElement) this.hourInput.nativeElement.value = h;
      if (this.minuteInput?.nativeElement) this.minuteInput.nativeElement.value = m;
      this.cdr.markForCheck();
      return;
    }

    const digits = text.replace(/\D/g, '').slice(0, 2);
    if (digits) {
      event.preventDefault();
      const maxVal = type === 'hour' ? 23 : 59;
      const clamped = this.clampAndPad(digits, maxVal, type === 'hour' ? this._hour : this._minute);
      this.applyPartValue(type, clamped, true);
      const targetEl = event.target as HTMLInputElement | null;
      if (targetEl) targetEl.value = clamped;
      if (type === 'hour') {
        this.focusInput('minute');
      }
      this.cdr.markForCheck();
    }
  }

  public onTimeKeydown(type: 'hour' | 'minute', event: KeyboardEvent): void {
    const maxVal = type === 'hour' ? 23 : 59;
    const inputEl = event.target as HTMLInputElement;

    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      this.open();
      return;
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      const current = parseInt(type === 'hour' ? this._hour : this._minute, 10) || 0;
      const delta = event.key === 'ArrowUp' ? 1 : -1;
      const nextNum = (current + delta + (maxVal + 1)) % (maxVal + 1);
      const nextStr = String(nextNum).padStart(2, '0');
      this.applyPartValue(type, nextStr, true);
      inputEl.value = nextStr;
      inputEl.select();
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      this.commitDraftIfNeeded('hour');
      this.commitDraftIfNeeded('minute');
      this.close();
      inputEl.blur();
      return;
    }

    if (type === 'hour' && (event.key === ':' || event.key === 'ArrowRight')) {
      const atEnd =
        inputEl.selectionStart === null || inputEl.selectionStart >= inputEl.value.length;
      if (event.key === ':' || atEnd) {
        event.preventDefault();
        this.commitDraftIfNeeded('hour');
        this.focusInput('minute');
      }
      return;
    }

    if (type === 'minute' && (event.key === 'ArrowLeft' || event.key === 'Backspace')) {
      const atStart =
        inputEl.selectionStart === null ||
        (inputEl.selectionStart === 0 && inputEl.selectionEnd === 0);
      if ((event.key === 'ArrowLeft' && atStart) || (event.key === 'Backspace' && !inputEl.value)) {
        event.preventDefault();
        this.commitDraftIfNeeded('minute');
        this.focusInput('hour');
      }
    }
  }

  public selectHour(val: string, event: Event): void {
    event.stopPropagation();
    const clamped = this.clampAndPad(val, 23, '00');
    this.applyPartValue('hour', clamped, true);
    this.cdr.markForCheck();
    this.portalRef?.detectChanges();
  }

  public selectMinute(val: string, event: Event): void {
    event.stopPropagation();
    const clamped = this.clampAndPad(val, 59, '00');
    this.applyPartValue('minute', clamped, true);
    this.cdr.markForCheck();
    this.portalRef?.detectChanges();
  }

  public onConfirm(event: Event): void {
    event.stopPropagation();
    this.commitDraftIfNeeded('hour');
    this.commitDraftIfNeeded('minute');
    this.close();
  }

  public onEscape(event: Event): void {
    if (event.defaultPrevented || !this.isOpen()) return;
    event.preventDefault();
    this.close();
  }

  public onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen() && !this.isFocused()) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (this.triggerContainer?.nativeElement.contains(target)) return;
    if (this.portalEl?.contains(target)) return;
    this.isFocused.set(false);
    this.close();
  }

  private applyPartValue(type: 'hour' | 'minute', val: string, updateDraft: boolean): void {
    if (type === 'hour') {
      this._hour = val;
      if (updateDraft) {
        this.hourDraft.set(val);
      }
      this.hourChange.emit(val);
    } else {
      this._minute = val;
      if (updateDraft) {
        this.minuteDraft.set(val);
      }
      this.minuteChange.emit(val);
    }
    this.portalRef?.detectChanges();
    this.scheduleScrollToSelected(type);
  }

  private commitDraftIfNeeded(type: 'hour' | 'minute'): void {
    const maxVal = type === 'hour' ? 23 : 59;
    const draft = type === 'hour' ? this.hourDraft() : this.minuteDraft();
    const fallback = type === 'hour' ? this._hour : this._minute;
    const normalized = draft ? this.clampAndPad(draft, maxVal, fallback) : fallback;

    if (type === 'hour') {
      const changed = normalized !== this._hour;
      this._hour = normalized;
      this.hourDraft.set(normalized);
      if (this.hourInput?.nativeElement) {
        this.hourInput.nativeElement.value = normalized;
      }
      if (changed) {
        this.hourChange.emit(normalized);
      }
    } else {
      const changed = normalized !== this._minute;
      this._minute = normalized;
      this.minuteDraft.set(normalized);
      if (this.minuteInput?.nativeElement) {
        this.minuteInput.nativeElement.value = normalized;
      }
      if (changed) {
        this.minuteChange.emit(normalized);
      }
    }
    this.portalRef?.detectChanges();
  }

  private focusInput(type: 'hour' | 'minute'): void {
    const target = type === 'hour' ? this.hourInput?.nativeElement : this.minuteInput?.nativeElement;
    if (!target) return;
    target.focus();
    target.select();
  }

  private clampAndPad(val: string | number | null | undefined, max: number, fallback: string): string {
    const raw = String(val ?? '').replace(/\D/g, '');
    if (!raw) return fallback;
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) return fallback;
    const clamped = Math.max(0, Math.min(max, parsed));
    return String(clamped).padStart(2, '0');
  }

  private scheduleScrollToSelected(only?: 'hour' | 'minute'): void {
    if (!this.isBrowser || !this.isOpen()) return;
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        if (!only || only === 'hour') {
          this.scrollSelectedIntoCenter(this.hourList?.nativeElement);
        }
        if (!only || only === 'minute') {
          this.scrollSelectedIntoCenter(this.minuteList?.nativeElement);
        }
      });
    });
  }

  private scrollSelectedIntoCenter(container?: HTMLElement): void {
    if (!container) return;
    const selectedEl = container.querySelector('[data-selected="true"]') as HTMLElement | null;
    if (!selectedEl) return;
    const targetTop = selectedEl.offsetTop - container.clientHeight / 2 + selectedEl.offsetHeight / 2;
    container.scrollTop = Math.max(0, targetTop);
  }

  private createPortal(): void {
    if (!this.isBrowser || this.portalRef || !this.panelTemplate) return;
    this.portalRef = this.vcr.createEmbeddedView(this.panelTemplate);
    this.portalRef.detectChanges();
    const rootNode = this.portalRef.rootNodes[0] as HTMLElement | undefined;
    if (rootNode) {
      this.portalEl = rootNode;
      document.body.appendChild(rootNode);
    }
  }

  private destroyPortal(): void {
    if (this.portalEl?.parentNode) {
      this.portalEl.parentNode.removeChild(this.portalEl);
    }
    this.portalEl = null;
    if (this.portalRef) {
      this.portalRef.destroy();
      this.portalRef = null;
    }
  }

  private updatePanelPosition(): void {
    if (!this.isBrowser || !this.triggerContainer?.nativeElement) return;

    const rect = this.triggerContainer.nativeElement.getBoundingClientRect();
    const panelWidth = 188;
    const estimatedHeight = 266;
    const gap = 6;
    const margin = 8;

    const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;

    const place: 'top' | 'bottom' =
      spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top';
    this.resolvedPlacement.set(place);

    let left = rect.left;
    if (left + panelWidth > window.innerWidth - margin) {
      left = window.innerWidth - margin - panelWidth;
    }
    if (left < margin) {
      left = margin;
    }

    const availableHeight = place === 'bottom' ? spaceBelow : spaceAbove;
    const maxHeight = Math.min(estimatedHeight, Math.max(180, availableHeight));
    const renderedHeight = this.portalEl?.offsetHeight || Math.min(estimatedHeight, maxHeight);

    const top =
      place === 'bottom'
        ? rect.bottom + gap
        : Math.max(margin, rect.top - gap - renderedHeight);

    this.panelStyle.set({
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${panelWidth}px`,
      maxHeight: `${Math.round(maxHeight)}px`,
    });

    this.portalRef?.detectChanges();
  }

  private attachListeners(): void {
    if (!this.isBrowser || this.scrollListener) return;
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = (event: Event) => {
        if (this.portalEl && event.target instanceof Node && this.portalEl.contains(event.target)) {
          return;
        }
        if (!this.rafId) {
          this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            if (this.isOpen()) {
              this.updatePanelPosition();
            }
          });
        }
      };
      this.resizeListener = () => {
        if (!this.rafId) {
          this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            if (this.isOpen()) {
              this.updatePanelPosition();
            }
          });
        }
      };
      window.addEventListener('scroll', this.scrollListener, { capture: true, passive: true });
      window.addEventListener('resize', this.resizeListener, { passive: true });
    });
  }

  private teardownListeners(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener, true);
      this.scrollListener = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
  }
}
