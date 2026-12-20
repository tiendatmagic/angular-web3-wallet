import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomDatePickerComponent } from './custom-date-picker.component';
import { describe, it, expect, beforeEach } from 'vitest';

describe('CustomDatePickerComponent', () => {
  let component: CustomDatePickerComponent;
  let fixture: ComponentFixture<CustomDatePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomDatePickerComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomDatePickerComponent);
    component = fixture.componentInstance;
  });

  it('should create the component with default state', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(component.isOpen()).toBe(false);
    expect(component.value()).toBe('');
    expect(component.showPresets).toBe(false);
    expect(component.resolvedPlacement).toBe('bottom');
  });

  it('should hide presets by default and render them when showPresets is true', () => {
    component.toggleOpen();
    fixture.detectChanges();

    const defaultPopover = fixture.nativeElement.querySelector('.date-picker-popover');
    expect(defaultPopover.textContent).not.toContain(component.presets[0].label);

    fixture.componentRef.setInput('showPresets', true);
    fixture.detectChanges();

    const presetPopover = fixture.nativeElement.querySelector('.date-picker-popover');
    expect(presetPopover.textContent).toContain(component.presets[0].label);
  });

  it('should toggle popover open and close', () => {
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);

    component.toggleOpen();
    expect(component.isOpen()).toBe(true);

    component.toggleOpen();
    expect(component.isOpen()).toBe(false);
  });

  it('should select date when clicking a calendar day', () => {
    fixture.detectChanges();
    let emittedValue = '';
    component.valueChange.subscribe(val => (emittedValue = val));

    const testDate = new Date(2026, 6, 15);
    const mockEvent = new MouseEvent('click');

    component.selectDate(testDate, mockEvent);

    expect(component.value()).toBe('2026-07-15');
    expect(emittedValue).toBe('2026-07-15');
    expect(component.isOpen()).toBe(false);
  });

  it('should clear value when clear method is called', () => {
    component.writeValue('2026-07-15');
    fixture.detectChanges();

    expect(component.value()).toBe('2026-07-15');

    const mockEvent = new MouseEvent('click');
    component.clear(mockEvent);

    expect(component.value()).toBe('');
    expect(component.isOpen()).toBe(false);
  });

  it('should compute resolvedPlacement correctly for top and bottom', () => {
    component.placement = 'top';
    fixture.detectChanges();
    component.toggleOpen();

    expect(component.resolvedPlacement).toBe('top');
    expect(component.popoverStyle['transform']).toBe('translateY(-100%)');

    component.placement = 'bottom';
    component.toggleOpen();
    component.toggleOpen();

    expect(component.resolvedPlacement).toBe('bottom');
    expect(component.popoverStyle['transform']).toBe('none');
  });

  it('should select preset days', () => {
    fixture.detectChanges();
    let emitted = '';
    component.valueChange.subscribe(v => (emitted = v));

    const mockEvent = new MouseEvent('click');
    component.selectPreset(0, mockEvent);

    expect(component.value()).toBeTruthy();
    expect(emitted).toBeTruthy();
    expect(component.isOpen()).toBe(false);
  });

  it('should render custom time picker instead of native select when enableTime is true', () => {
    component.enableTime = true;
    component.toggleOpen();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('select')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-time-picker-field')).toBeTruthy();
  });

  it('should clamp out-of-range hour/minute and reset time on clear', () => {
    component.enableTime = true;
    component.toggleOpen();
    component.onHourChange(99);
    component.onMinuteChange(-5);

    expect(component.selectedHour()).toBe(23);
    expect(component.selectedMinute()).toBe(0);

    component.clear(new MouseEvent('click'));
    expect(component.selectedHour()).toBe(0);
    expect(component.selectedMinute()).toBe(0);
  });

  it('should navigate to year 2000 via year and month drill-down views', () => {
    component.writeValue('2026-07-10');
    component.toggleOpen();
    fixture.detectChanges();

    const mockEvent = new MouseEvent('click');
    component.openYearView(mockEvent);
    expect(component.viewMode()).toBe('years');
    expect(component.yearRangeStart()).toBe(2016);

    component.prevHeader(mockEvent);
    expect(component.yearRangeStart()).toBe(2004);

    component.prevHeader(mockEvent);
    expect(component.yearRangeStart()).toBe(1992);
    expect(component.yearOptions()).toContain(2000);

    component.selectYear(2000, mockEvent);
    expect(component.currentYear()).toBe(2000);
    expect(component.viewMode()).toBe('months');

    component.selectMonth(4, mockEvent);
    expect(component.currentMonth()).toBe(4);
    expect(component.viewMode()).toBe('days');
  });

  it('should disable out-of-range years/months and handle Escape from sub-views', () => {
    fixture.componentRef.setInput('minDate', '2026-05-10');
    fixture.componentRef.setInput('maxDate', '2026-09-20');
    component.writeValue('2026-07-10');
    component.toggleOpen();
    fixture.detectChanges();

    expect(component.isYearDisabled(2025)).toBe(true);
    expect(component.isYearDisabled(2026)).toBe(false);
    expect(component.isYearDisabled(2027)).toBe(true);
    expect(component.isMonthDisabled(3)).toBe(true);
    expect(component.isMonthDisabled(4)).toBe(false);
    expect(component.isMonthDisabled(8)).toBe(false);
    expect(component.isMonthDisabled(9)).toBe(true);

    component.openMonthView(new MouseEvent('click'));
    expect(component.viewMode()).toBe('months');

    component.onEscape();
    expect(component.viewMode()).toBe('days');
    expect(component.isOpen()).toBe(true);

    component.onEscape();
    expect(component.isOpen()).toBe(false);
  });
});
