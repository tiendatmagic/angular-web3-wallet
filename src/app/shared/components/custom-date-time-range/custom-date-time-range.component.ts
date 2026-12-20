import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  inject,
  signal,
  computed,
  effect,
  forwardRef,
  ViewChild,
  ViewChildren,
  QueryList,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { TimePickerFieldComponent } from '../time-picker-field/time-picker-field.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { DropdownService } from '@core/services/dropdown.service';
import { getContainingBlockOffset } from '@core/utils/dom.utils';

export interface DateTimeRangeValue {
  startDate: string;
  endDate: string;
}

@Component({
  selector: 'app-custom-date-time-range',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'block',
    '(document:click)': 'onClickOutside($event)',
    '(document:keydown.escape)': 'onEscape($event)'
  },
  imports: [CommonModule, FormsModule, IconComponent, TimePickerFieldComponent, TranslatePipe],
  templateUrl: './custom-date-time-range.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomDateTimeRangeComponent),
      multi: true
    }
  ]
})
export class CustomDateTimeRangeComponent implements ControlValueAccessor, OnDestroy {
  private readonly elementRef = inject(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);
  public readonly lang = inject(TranslationService);
  private readonly dropdownService = inject(DropdownService);
  private readonly ngZone = inject(NgZone);
  public readonly instanceId = 'date_range_' + Math.random().toString(36).substring(2, 9);
  private scrollListener: any;
  private rafId: number | null = null;

  @Input() placeholder: string = '';
  @Input() disabled: boolean = false;
  @Input() showTime: boolean = false;
  @Input() showPresets: boolean = false;
  @Input() minDate: string = '';
  @Input() maxDate: string = '';
  @Input() placement: 'auto' | 'top' | 'bottom' = 'auto';
  @Input() clearable: boolean = true;

  @Input('value') set valueInput(val: any) {
    this.writeValue(val);
  }
  get valueInput(): DateTimeRangeValue {
    return this.value();
  }

  @Output() valueChange = new EventEmitter<DateTimeRangeValue>();

  @ViewChild('triggerDiv', { static: false }) triggerDiv!: ElementRef<HTMLDivElement>;
  @ViewChildren(TimePickerFieldComponent) private timePickers?: QueryList<TimePickerFieldComponent>;
  public readonly value = signal<DateTimeRangeValue>({ startDate: '', endDate: '' });
  public readonly isOpen = signal<boolean>(false);
  public resolvedPlacement: 'top' | 'bottom' = 'bottom';

  private readonly syncOpenState = effect(() => {
    const activeId = this.dropdownService.activeDropdownId();
    if (activeId !== this.instanceId && this.isOpen()) {
      this.isOpen.set(false);
      this.closeAllTimeDropdowns();
      this.detachListeners();
      this.cdr.markForCheck();
    }
  });

  public readonly currentYear = signal<number>(new Date().getFullYear());
  public readonly currentMonth = signal<number>(new Date().getMonth());
  public readonly viewMode = signal<'days' | 'months' | 'years'>('days');
  public readonly yearRangeStart = signal<number>(Math.floor(new Date().getFullYear() / 12) * 12);
  public readonly monthAnimKey = signal<number>(0);
  public readonly monthAnimDir = signal<'prev' | 'next' | null>(null);

  public readonly tempStartDate = signal<string>('');
  public readonly tempEndDate = signal<string>('');
  public readonly tempStartTime = signal<string>('00:00');
  public readonly tempEndTime = signal<string>('23:59');
  public readonly hoveredDate = signal<Date | null>(null);

  public readonly hoursArray = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  public readonly minutesArray = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  public readonly startHour = signal<string>('00');
  public readonly startMinute = signal<string>('00');
  public readonly endHour = signal<string>('23');
  public readonly endMinute = signal<string>('59');

  public readonly showStartHourDropdown = signal<boolean>(false);
  public readonly showStartMinuteDropdown = signal<boolean>(false);
  public readonly showEndHourDropdown = signal<boolean>(false);
  public readonly showEndMinuteDropdown = signal<boolean>(false);

  public get weekdays(): string[] {
    return [
      'date.mon_short',
      'date.tue_short',
      'date.wed_short',
      'date.thu_short',
      'date.fri_short',
      'date.sat_short',
      'date.sun_short'
    ].map(key => this.lang.translate(key));
  }
  public popoverStyle: { [key: string]: string } = {};
  public get presets() {
    return [
      { label: this.lang.translate('date.today'), id: 'today' },
      { label: this.lang.translate('date.yesterday'), id: 'yesterday' },
      { label: this.lang.translate('date.last_7_days'), id: 'last_7_days' },
      { label: this.lang.translate('date.last_30_days'), id: 'last_30_days' },
      { label: this.lang.translate('date.this_month'), id: 'this_month' }
    ];
  }

  public readonly displayValue = computed(() => {
    const val = this.value();
    if (!val.startDate) return '';

    const formatStr = (str: string) => {
      if (!str) return '';
      const parts = str.split(/[ T]/);
      const datePart = parts[0];
      const timePart = parts[1] ? parts[1].substring(0, 5) : '';

      const dParts = datePart.split('-');
      if (dParts.length === 3) {
        const dateFormatted = `${dParts[2]}/${dParts[1]}/${dParts[0]}`;
        return timePart ? `${dateFormatted} ${timePart}` : dateFormatted;
      }
      return str;
    };

    const start = formatStr(val.startDate);
    const end = formatStr(val.endDate);

    if (start && end) {
      return `${start} - ${end}`;
    }
    return start || '';
  });

  public readonly calendarDays = computed(() => {
    const year = this.currentYear();
    const month = this.currentMonth();
    const firstDay = new Date(year, month, 1);
    const startDayOfWeek = firstDay.getDay();
    const offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    const startDate = new Date(year, month, 1 - offset);

    const daysArray: Date[] = [];
    for (let i = 0; i < 42; i++) {
      daysArray.push(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i));
    }
    return daysArray;
  });

  public readonly currentMonthName = computed(() => {
    this.lang.currentLang();
    return new Intl.DateTimeFormat(this.lang.currentLang(), { month: 'long' })
      .format(new Date(this.currentYear(), this.currentMonth(), 1));
  });

  public readonly monthOptions = computed(() => {
    const locale = this.lang.currentLang();
    const formatter = new Intl.DateTimeFormat(locale, { month: 'short' });
    return Array.from({ length: 12 }, (_, index) => ({
      index,
      label: formatter.format(new Date(this.currentYear(), index, 1)),
    }));
  });

  public readonly yearOptions = computed(() => {
    const start = this.yearRangeStart();
    return Array.from({ length: 12 }, (_, i) => start + i);
  });

  public readonly yearRangeLabel = computed(() => {
    const start = this.yearRangeStart();
    return `${start} – ${start + 11}`;
  });

  private attachListeners(): void {
    if (this.scrollListener || typeof window === 'undefined') return;
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = () => {
        if (!this.rafId) {
          this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            if (this.isOpen()) {
              this.updatePopoverPosition();
              this.cdr.markForCheck();
            }
          });
        }
      };
      window.addEventListener('scroll', this.scrollListener, { capture: true, passive: true });
      window.addEventListener('resize', this.scrollListener, { passive: true });
    });
  }

  private detachListeners(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener, true);
      window.removeEventListener('resize', this.scrollListener);
      this.scrollListener = null;
    }
  }

  ngOnDestroy(): void {
    this.detachListeners();
  }

  public onClickOutside(event: MouseEvent): void {
    if (this.isOpen() && !this.elementRef.nativeElement.contains(event.target)) {
      const targetNode = event.target as Node;
      const popover = document.querySelector('.date-time-range-popover');
      if (popover && popover.contains(targetNode)) return;
      const timePopover = document.querySelector('.time-picker-popover');
      if (timePopover && timePopover.contains(targetNode)) return;
      this.cancel();
    }
  }

  public onEscape(event?: Event): void {
    if (!this.isOpen()) return;
    event?.preventDefault();
    if (this.timePickers?.some(tp => tp.isOpen())) {
      this.closeAllTimeDropdowns();
      return;
    }
    if (this.viewMode() !== 'days') {
      this.viewMode.set('days');
      this.cdr.markForCheck();
      return;
    }
    this.cancel();
  }

  public toggleOpen(): void {
    if (this.disabled) return;
    const nextState = !this.isOpen();
    if (nextState) {
      this.openPopover();
    } else {
      this.cancel();
    }
  }

  private openPopover(): void {
    const val = this.value();
    if (val.startDate) {
      const startParts = val.startDate.split(/[ T]/);
      this.tempStartDate.set(startParts[0]);
      if (startParts[1]) {
        const timeParts = startParts[1].split(':');
        const sh = this.normalizeTimePart(timeParts[0], 23, '00');
        const sm = this.normalizeTimePart(timeParts[1], 59, '00');
        this.startHour.set(sh);
        this.startMinute.set(sm);
        this.tempStartTime.set(`${sh}:${sm}`);
      } else {
        this.tempStartTime.set('00:00');
        this.startHour.set('00');
        this.startMinute.set('00');
      }

      if (val.endDate) {
        const endParts = val.endDate.split(/[ T]/);
        this.tempEndDate.set(endParts[0]);
        if (endParts[1]) {
          const timeParts = endParts[1].split(':');
          const eh = this.normalizeTimePart(timeParts[0], 23, '23');
          const em = this.normalizeTimePart(timeParts[1], 59, '59');
          this.endHour.set(eh);
          this.endMinute.set(em);
          this.tempEndTime.set(`${eh}:${em}`);
        } else {
          this.tempEndTime.set('23:59');
          this.endHour.set('23');
          this.endMinute.set('59');
        }
      } else {
        this.tempEndDate.set('');
        this.tempEndTime.set('23:59');
        this.endHour.set('23');
        this.endMinute.set('59');
      }
    } else {
      this.tempStartDate.set('');
      this.tempEndDate.set('');
      this.tempStartTime.set('00:00');
      this.tempEndTime.set('23:59');
      this.startHour.set('00');
      this.startMinute.set('00');
      this.endHour.set('23');
      this.endMinute.set('59');
    }

    const baseDateStr = this.tempStartDate() || this.formatDate(new Date());
    const baseDate = this.parseDate(baseDateStr) || new Date();
    this.currentYear.set(baseDate.getFullYear());
    this.currentMonth.set(baseDate.getMonth());
    this.yearRangeStart.set(Math.floor(baseDate.getFullYear() / 12) * 12);
    this.viewMode.set('days');
    this.monthAnimDir.set(null);
    this.hoveredDate.set(null);
    this.closeAllTimeDropdowns();
    this.isOpen.set(true);
    this.dropdownService.open(this.instanceId);
    this.attachListeners();
    this.updatePopoverPosition();
    this.cdr.markForCheck();
  }

  private updatePopoverPosition(): void {
    const triggerEl = this.triggerDiv?.nativeElement;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const offset = getContainingBlockOffset(triggerEl);
    const estimatedHeight = this.showTime
      ? this.showPresets
        ? 460
        : 420
      : this.showPresets
        ? 390
        : 350;
    const popoverWidth = Math.min(this.showTime ? 344 : 320, window.innerWidth - 16);
    const gap = 6;

    const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;

    let placeFinal: 'top' | 'bottom';
    if (this.placement === 'top') {
      placeFinal = 'top';
    } else if (this.placement === 'bottom') {
      placeFinal = 'bottom';
    } else {
      if (spaceBelow >= estimatedHeight) {
        placeFinal = 'bottom';
      } else if (spaceAbove >= estimatedHeight) {
        placeFinal = 'top';
      } else {
        placeFinal = spaceBelow >= spaceAbove ? 'bottom' : 'top';
      }
    }

    this.resolvedPlacement = placeFinal;

    let left = rect.left;
    if (left + popoverWidth > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - 8 - popoverWidth);
    }
    if (left < 8) left = 8;

    if (placeFinal === 'bottom') {
      this.popoverStyle = {
        position: 'fixed',
        top: `${rect.bottom + gap - offset.top}px`,
        left: `${left - offset.left}px`,
        width: `${popoverWidth}px`,
        maxWidth: 'calc(100vw - 16px)',
        maxHeight: `${Math.max(220, spaceBelow)}px`,
        transform: 'none',
        overflowY: 'auto',
        zIndex: '85',
      };
    } else {
      this.popoverStyle = {
        position: 'fixed',
        top: `${rect.top - gap - offset.top}px`,
        left: `${left - offset.left}px`,
        width: `${popoverWidth}px`,
        maxWidth: 'calc(100vw - 16px)',
        maxHeight: `${Math.max(220, spaceAbove)}px`,
        transform: 'translateY(-100%)',
        overflowY: 'auto',
        zIndex: '85',
      };
    }
  }

  public prevHeader(event: Event): void {
    event.stopPropagation();
    const mode = this.viewMode();
    if (mode === 'days') {
      this.prevMonth(event);
      return;
    }
    if (mode === 'months') {
      this.currentYear.update(y => y - 1);
    } else {
      this.yearRangeStart.update(s => s - 12);
    }
    this.monthAnimDir.set('prev');
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public nextHeader(event: Event): void {
    event.stopPropagation();
    const mode = this.viewMode();
    if (mode === 'days') {
      this.nextMonth(event);
      return;
    }
    if (mode === 'months') {
      this.currentYear.update(y => y + 1);
    } else {
      this.yearRangeStart.update(s => s + 12);
    }
    this.monthAnimDir.set('next');
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public openMonthView(event: Event): void {
    event.stopPropagation();
    this.viewMode.set(this.viewMode() === 'months' ? 'days' : 'months');
    this.monthAnimDir.set(null);
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public openYearView(event: Event): void {
    event.stopPropagation();
    this.yearRangeStart.set(Math.floor(this.currentYear() / 12) * 12);
    this.viewMode.set(this.viewMode() === 'years' ? 'days' : 'years');
    this.monthAnimDir.set(null);
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public selectMonth(monthIndex: number, event: Event): void {
    event.stopPropagation();
    if (this.isMonthDisabled(monthIndex)) return;
    this.currentMonth.set(monthIndex);
    this.viewMode.set('days');
    this.monthAnimDir.set(null);
    this.monthAnimKey.update(k => k + 1);
    this.cdr.markForCheck();
  }

  public selectYear(year: number, event: Event): void {
    event.stopPropagation();
    if (this.isYearDisabled(year)) return;
    this.currentYear.set(year);
    this.viewMode.set('months');
    this.monthAnimDir.set(null);
    this.monthAnimKey.update(k => k + 1);
    this.cdr.markForCheck();
  }

  public prevMonth(event: Event): void {
    event.stopPropagation();
    const current = this.currentMonth();
    if (current === 0) {
      this.currentMonth.set(11);
      this.currentYear.update(y => y - 1);
    } else {
      this.currentMonth.set(current - 1);
    }
    this.monthAnimDir.set('prev');
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public nextMonth(event: Event): void {
    event.stopPropagation();
    const current = this.currentMonth();
    if (current === 11) {
      this.currentMonth.set(0);
      this.currentYear.update(y => y + 1);
    } else {
      this.currentMonth.set(current + 1);
    }
    this.monthAnimDir.set('next');
    this.monthAnimKey.update(k => k + 1);
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public readonly activePresetId = signal<string | null>(null);

  public selectDate(date: Date, event: Event): void {
    event.stopPropagation();
    if (this.isDateDisabled(date)) return;

    this.activePresetId.set(null);

    const formatted = this.formatDate(date);
    const start = this.tempStartDate();
    const end = this.tempEndDate();

    if (!start || (start && end)) {
      this.tempStartDate.set(formatted);
      this.tempEndDate.set('');
    } else {
      const startDateObj = this.parseDate(start);
      if (startDateObj && date >= startDateObj) {
        this.tempEndDate.set(formatted);
      } else {
        this.tempStartDate.set(formatted);
        this.tempEndDate.set('');
      }
    }
    this.closeAllTimeDropdowns();
    this.cdr.markForCheck();
  }

  public onDateHover(date: Date): void {
    if (this.tempStartDate() && !this.tempEndDate()) {
      this.hoveredDate.set(date);
    } else {
      this.hoveredDate.set(null);
    }
  }

  public closeAllTimeDropdowns(): void {
    this.showStartHourDropdown.set(false);
    this.showStartMinuteDropdown.set(false);
    this.showEndHourDropdown.set(false);
    this.showEndMinuteDropdown.set(false);
    this.timePickers?.forEach(tp => tp.close());
  }

  public selectTimeValue(type: 'startHour' | 'startMinute' | 'endHour' | 'endMinute', val: string, event?: Event): void {
    if (event) event.stopPropagation();
    if (!this.tempStartDate()) {
      this.tempStartDate.set(this.formatDate(new Date()));
    }
    if ((type === 'endHour' || type === 'endMinute') && !this.tempEndDate()) {
      this.tempEndDate.set(this.tempStartDate());
    }
    if (type === 'startHour') this.startHour.set(this.normalizeTimePart(val, 23, '00'));
    if (type === 'startMinute') this.startMinute.set(this.normalizeTimePart(val, 59, '00'));
    if (type === 'endHour') this.endHour.set(this.normalizeTimePart(val, 23, '23'));
    if (type === 'endMinute') this.endMinute.set(this.normalizeTimePart(val, 59, '59'));

    this.onTimeChange();
    this.cdr.markForCheck();
  }

  private normalizeTimePart(val: string | undefined, max: number, fallback: string): string {
    const raw = String(val ?? '').replace(/\D/g, '');
    if (!raw) return fallback;
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) return fallback;
    return String(Math.max(0, Math.min(max, parsed))).padStart(2, '0');
  }

  public onTimeChange(): void {
    this.tempStartTime.set(`${this.startHour()}:${this.startMinute()}`);
    this.tempEndTime.set(`${this.endHour()}:${this.endMinute()}`);
  }

  public apply(event?: Event): void {
    if (event) event.stopPropagation();

    this.timePickers?.forEach(tp => tp.commitPendingDraft());

    let start = this.tempStartDate();
    let end = this.tempEndDate();

    if (!start) {
      start = this.formatDate(new Date());
      this.tempStartDate.set(start);
    }
    if (!end) end = start;

    let finalStart = start;
    let finalEnd = end;

    if (this.showTime) {
      const startTotal = parseInt(this.startHour(), 10) * 60 + parseInt(this.startMinute(), 10);
      const endTotal = parseInt(this.endHour(), 10) * 60 + parseInt(this.endMinute(), 10);
      if (start === end && startTotal > endTotal) {
        const sh = this.startHour();
        const sm = this.startMinute();
        this.startHour.set(this.endHour());
        this.startMinute.set(this.endMinute());
        this.endHour.set(sh);
        this.endMinute.set(sm);
      }
      this.onTimeChange();
      finalStart = `${start} ${this.tempStartTime()}`;
      finalEnd = `${end} ${this.tempEndTime()}`;
    }

    const newValue: DateTimeRangeValue = {
      startDate: finalStart,
      endDate: finalEnd
    };

    this.value.set(newValue);
    this.valueChange.emit(newValue);
    this.onChange(newValue);
    this.onTouched();
    this.closeAllTimeDropdowns();
    this.isOpen.set(false);
    this.dropdownService.close(this.instanceId);
    this.detachListeners();
    this.cdr.markForCheck();
  }

  public cancel(event?: Event): void {
    if (event) event.stopPropagation();
    this.closeAllTimeDropdowns();
    this.isOpen.set(false);
    this.dropdownService.close(this.instanceId);
    this.detachListeners();
    this.cdr.markForCheck();
  }

  public clear(event: Event): void {
    event.stopPropagation();
    if (this.disabled) return;

    const emptyValue: DateTimeRangeValue = { startDate: '', endDate: '' };
    this.value.set(emptyValue);
    this.valueChange.emit(emptyValue);
    this.onChange(emptyValue);
    this.onTouched();

    this.tempStartDate.set('');
    this.tempEndDate.set('');
    this.activePresetId.set(null);
    this.closeAllTimeDropdowns();
    this.isOpen.set(false);
    this.dropdownService.close(this.instanceId);
    this.detachListeners();
    this.cdr.markForCheck();
  }

  public selectPreset(presetId: string, event: Event): void {
    event.stopPropagation();
    this.activePresetId.set(presetId);
    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (presetId) {
      case 'today':
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        this.startHour.set('00');
        this.startMinute.set('00');
        this.endHour.set('23');
        this.endMinute.set('59');
        this.tempStartTime.set('00:00');
        this.tempEndTime.set('23:59');
        break;
      case 'yesterday':
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
        end = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
        this.startHour.set('00');
        this.startMinute.set('00');
        this.endHour.set('23');
        this.endMinute.set('59');
        this.tempStartTime.set('00:00');
        this.tempEndTime.set('23:59');
        break;
      case 'last_7_days':
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
        end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        this.startHour.set('00');
        this.startMinute.set('00');
        this.endHour.set('23');
        this.endMinute.set('59');
        this.tempStartTime.set('00:00');
        this.tempEndTime.set('23:59');
        break;
      case 'last_30_days':
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29);
        end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        this.startHour.set('00');
        this.startMinute.set('00');
        this.endHour.set('23');
        this.endMinute.set('59');
        this.tempStartTime.set('00:00');
        this.tempEndTime.set('23:59');
        break;
      case 'this_month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        this.startHour.set('00');
        this.startMinute.set('00');
        this.endHour.set('23');
        this.endMinute.set('59');
        this.tempStartTime.set('00:00');
        this.tempEndTime.set('23:59');
        break;
    }

    this.tempStartDate.set(this.formatDate(start));
    this.tempEndDate.set(this.formatDate(end));

    this.apply();
  }

  public isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }

  public isStart(date: Date): boolean {
    return this.tempStartDate() === this.formatDate(date);
  }

  public isEnd(date: Date): boolean {
    return this.tempEndDate() === this.formatDate(date);
  }

  public isInRange(date: Date): boolean {
    const start = this.tempStartDate();
    const end = this.tempEndDate();
    if (!start || !end) return false;

    const checkTime = this.clearTime(date).getTime();
    const startTime = this.parseDate(start)!.getTime();
    const endTime = this.parseDate(end)!.getTime();

    return checkTime > startTime && checkTime < endTime;
  }

  public isHoverRange(date: Date): boolean {
    const start = this.tempStartDate();
    const end = this.tempEndDate();
    const hover = this.hoveredDate();
    if (!start || end || !hover) return false;

    const checkTime = this.clearTime(date).getTime();
    const startTime = this.parseDate(start)!.getTime();
    const hoverTime = this.clearTime(hover).getTime();

    if (hoverTime >= startTime) {
      return checkTime > startTime && checkTime < hoverTime;
    } else {
      return checkTime > hoverTime && checkTime < startTime;
    }
  }

  public isHoverEndDate(date: Date): boolean {
    const start = this.tempStartDate();
    const end = this.tempEndDate();
    const hover = this.hoveredDate();
    if (!start || end || !hover) return false;

    const checkTime = this.clearTime(date).getTime();
    const startTime = this.parseDate(start)!.getTime();
    const hoverTime = this.clearTime(hover).getTime();

    return checkTime === hoverTime && hoverTime > startTime;
  }

  public isHoverStartDate(date: Date): boolean {
    const start = this.tempStartDate();
    const end = this.tempEndDate();
    const hover = this.hoveredDate();
    if (!start || end || !hover) return false;

    const checkTime = this.clearTime(date).getTime();
    const startTime = this.parseDate(start)!.getTime();
    const hoverTime = this.clearTime(hover).getTime();

    return checkTime === hoverTime && hoverTime < startTime;
  }

  private clearTime(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  public getHighlightClass(date: Date): string {
    const start = this.tempStartDate();
    const end = this.tempEndDate();
    const hover = this.hoveredDate();

    if (!start) return 'hidden';

    const dTime = this.clearTime(date).getTime();
    const sTime = this.parseDate(start)!.getTime();
    const eTime = end ? this.parseDate(end)!.getTime() : null;
    const hTime = hover ? this.clearTime(hover).getTime() : null;

    let rangeStart = sTime;
    let rangeEnd = eTime;

    if (!end && hTime !== null) {
      if (hTime >= sTime) {
        rangeEnd = hTime;
      } else {
        rangeStart = hTime;
        rangeEnd = sTime;
      }
    }

    if (rangeEnd === null) {
      if (dTime !== sTime) return 'hidden';
    } else {
      if (dTime < rangeStart || dTime > rangeEnd) return 'hidden';
    }

    if (rangeEnd === null || rangeStart === rangeEnd) {
      return 'rounded-full w-full';
    }

    if (dTime === rangeStart) {
      return 'rounded-l-full w-full';
    }

    if (dTime === rangeEnd) {
      return 'rounded-r-full w-full';
    }

    return 'w-full';
  }

  public isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth();
  }

  private getDateBounds(): { minDay: Date | null; maxDay: Date | null } {
    const min = this.minDate ? this.parseDate(this.minDate) : null;
    const max = this.maxDate ? this.parseDate(this.maxDate) : null;
    return {
      minDay: min ? new Date(min.getFullYear(), min.getMonth(), min.getDate()) : null,
      maxDay: max ? new Date(max.getFullYear(), max.getMonth(), max.getDate()) : null,
    };
  }

  public isMonthDisabled(monthIndex: number): boolean {
    const { minDay, maxDay } = this.getDateBounds();
    const year = this.currentYear();
    const monthStart = new Date(year, monthIndex, 1);
    const monthEnd = new Date(year, monthIndex + 1, 0);
    if (minDay && monthEnd.getTime() < minDay.getTime()) return true;
    if (maxDay && monthStart.getTime() > maxDay.getTime()) return true;
    return false;
  }

  public isYearDisabled(year: number): boolean {
    const { minDay, maxDay } = this.getDateBounds();
    if (minDay && year < minDay.getFullYear()) return true;
    if (maxDay && year > maxDay.getFullYear()) return true;
    return false;
  }

  public isDateDisabled(date: Date): boolean {
    const { minDay, maxDay } = this.getDateBounds();
    const checkDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    if (minDay && checkDay.getTime() < minDay.getTime()) return true;
    if (maxDay && checkDay.getTime() > maxDay.getTime()) return true;
    return false;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private parseDate(str: string): Date | null {
    if (!str) return null;
    const parts = str.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  }

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  public writeValue(value: any): void {
    if (value && typeof value === 'object' && 'startDate' in value && 'endDate' in value) {
      this.value.set(value);
    } else {
      this.value.set({ startDate: '', endDate: '' });
    }
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }
}
