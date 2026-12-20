import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomSliderComponent, SliderRangeValue } from './custom-slider.component';

describe('CustomSliderComponent', () => {
  let component: CustomSliderComponent;
  let fixture: ComponentFixture<CustomSliderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomSliderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomSliderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('updates single value and computes percentage', () => {
    let emitted: number | undefined;
    component.valueChange.subscribe((v) => (emitted = v));

    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 200);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input[type="range"]') as HTMLInputElement;
    input.value = '50';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.value()).toBe(50);
    expect(component.percentage()).toBe(25);
    expect(emitted).toBe(50);
  });

  it('supports dual-thumb range mode with minGap enforcement', () => {
    let latest: SliderRangeValue | undefined;
    component.rangeValueChange.subscribe((v) => (latest = v));

    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('minGap', 15);
    fixture.componentRef.setInput('rangeValue', [20, 60]);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input[type="range"]') as NodeListOf<HTMLInputElement>;
    expect(inputs.length).toBe(2);

    inputs[0].value = '55';
    inputs[0].dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(45);
    expect(component.rangeEnd()).toBe(60);
    expect(latest).toEqual([45, 60]);

    inputs[1].value = '40';
    inputs[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.rangeEnd()).toBe(60);
  });

  it('normalizes reversed range values via writeValue', () => {
    fixture.componentRef.setInput('range', true);
    component.writeValue([80, 30]);
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(30);
    expect(component.rangeEnd()).toBe(80);
    expect(component.filledLeftPercentage()).toBe(30);
    expect(component.filledWidthPercentage()).toBe(50);
  });

  it('keeps native input DOM value synced when clamped at minGap boundary', () => {
    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 10);
    fixture.componentRef.setInput('minGap', 10);
    fixture.componentRef.setInput('rangeValue', [50, 60]);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input[type="range"]') as NodeListOf<HTMLInputElement>;
    inputs[0].value = '80';
    inputs[0].dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(50);
    expect(inputs[0].value).toBe('50');

    inputs[1].value = '30';
    inputs[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.rangeEnd()).toBe(60);
    expect(inputs[1].value).toBe('60');
  });

  it('enforces minGap aligned to step when normalizing range values', () => {
    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 10);
    fixture.componentRef.setInput('minGap', 15);
    fixture.componentRef.setInput('rangeValue', [40, 50]);
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(40);
    expect(component.rangeEnd()).toBe(60);
  });

  it('applies pending range array written before range input is enabled', () => {
    component.writeValue([25, 75]);
    fixture.componentRef.setInput('range', true);
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(25);
    expect(component.rangeEnd()).toBe(75);
  });

  it('picks closest thumb using inner track bounds and drags smoothly', () => {
    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 5);
    fixture.componentRef.setInput('rangeValue', [20, 80]);
    fixture.detectChanges();

    const trackEl = component.trackBar!.nativeElement;
    vi.spyOn(trackEl, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      width: 200,
      top: 0,
      bottom: 6,
      right: 300,
      height: 6,
      x: 100,
      y: 0,
      toJSON: () => ({}),
    });

    const container = fixture.nativeElement.firstElementChild as HTMLElement;
    container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 150, button: 0, pointerId: 1 }));
    fixture.detectChanges();

    expect(component.activeThumb()).toBe('start');
    expect(component.rangeStart()).toBe(25);
    expect(component.isDragging()).toBe(true);

    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 170, pointerId: 1 }));
    fixture.detectChanges();

    expect(component.rangeStart()).toBe(35);

    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
    fixture.detectChanges();

    expect(component.isDragging()).toBe(false);
  });

  it('computes decimal step marks accurately including final mark', () => {
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 1);
    fixture.componentRef.setInput('step', 0.1);
    fixture.componentRef.setInput('marks', true);
    fixture.componentRef.setInput('value', 0.3);
    fixture.detectChanges();

    const marks = component.markPositions();
    expect(marks.length).toBe(11);
    expect(marks[10]).toBe(100);
    expect(component.isMarkActive(marks[3])).toBe(true);
    expect(component.isMarkActive(marks[4])).toBe(false);
  });

  it('merges range tooltips when thumbs are close and separates when apart', () => {
    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('showValueLabel', true);
    fixture.componentRef.setInput('rangeValue', [50, 55]);
    fixture.detectChanges();

    expect(component.shouldMergeTooltips()).toBe(true);
    expect(component.mergedTooltipText()).toBe('50 – 55');

    fixture.componentRef.setInput('rangeValue', [50, 50]);
    fixture.detectChanges();
    expect(component.mergedTooltipText()).toBe('50');

    fixture.componentRef.setInput('rangeValue', [20, 60]);
    fixture.detectChanges();
    expect(component.shouldMergeTooltips()).toBe(false);
  });

  it('uses high-contrast active mark classes compatible with dark mode', () => {
    fixture.componentRef.setInput('color', 'primary');
    expect(component.activeMarkClass).not.toContain('var(--color-primary)');

    fixture.componentRef.setInput('color', 'secondary');
    expect(component.activeMarkClass).not.toContain('var(--color-secondary)');
  });

  it('animates tooltip visibility on hover, focus, drag, and supports always mode', () => {
    fixture.componentRef.setInput('range', true);
    fixture.componentRef.setInput('showValueLabel', true);
    fixture.componentRef.setInput('rangeValue', [20, 60]);
    fixture.detectChanges();

    const container = fixture.nativeElement.firstElementChild as HTMLElement;
    expect(component.isTooltipVisible()).toBe(false);

    container.dispatchEvent(new PointerEvent('pointerenter'));
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(true);

    container.dispatchEvent(new PointerEvent('pointerleave'));
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(false);

    component.focusedThumb.set('start');
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(true);

    component.focusedThumb.set(null);
    component.isDragging.set(true);
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(true);

    component.isDragging.set(false);
    fixture.componentRef.setInput('valueLabelDisplay', 'always');
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(true);
  });

  it('tracks pointer continuously while dragging marked sliders and snaps visual position on release', () => {
    fixture.componentRef.setInput('range', false);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 10);
    fixture.componentRef.setInput('marks', true);
    fixture.componentRef.setInput('value', 20);
    fixture.detectChanges();

    const trackEl = component.trackBar!.nativeElement;
    vi.spyOn(trackEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 200,
      top: 0,
      bottom: 6,
      right: 200,
      height: 6,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const container = fixture.nativeElement.firstElementChild as HTMLElement;
    container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 68, button: 0, pointerId: 2 }));
    fixture.detectChanges();

    expect(component.value()).toBe(30);
    expect(component.percentage()).toBeCloseTo(34, 4);

    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2 }));
    fixture.detectChanges();

    expect(component.isDragging()).toBe(false);
    expect(component.percentage()).toBe(30);
  });

  it('keeps visual thumb locked to snapped step when marks are disabled or dragMode is step', () => {
    fixture.componentRef.setInput('range', false);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 5);
    fixture.componentRef.setInput('marks', false);
    fixture.componentRef.setInput('value', 30);
    fixture.detectChanges();

    const trackEl = component.trackBar!.nativeElement;
    vi.spyOn(trackEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 200,
      top: 0,
      bottom: 6,
      right: 200,
      height: 6,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const container = fixture.nativeElement.firstElementChild as HTMLElement;
    container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 64, button: 0, pointerId: 3 }));
    fixture.detectChanges();

    expect(component.value()).toBe(30);
    expect(component.percentage()).toBe(30);

    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 3 }));
    fixture.detectChanges();
    expect(component.percentage()).toBe(30);

    fixture.componentRef.setInput('marks', true);
    fixture.componentRef.setInput('dragMode', 'step');
    fixture.detectChanges();

    container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 74, button: 0, pointerId: 4 }));
    fixture.detectChanges();

    expect(component.value()).toBe(35);
    expect(component.percentage()).toBe(35);

    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 4 }));
  });

  it('enables showValueLabel by default and hides tooltips only when explicitly set to false', () => {
    expect(component.showValueLabel).toBe(true);

    component.isDragging.set(true);
    fixture.detectChanges();
    expect(component.isTooltipVisible()).toBe(true);

    fixture.componentRef.setInput('showValueLabel', false);
    fixture.componentRef.setInput('valueLabelDisplay', 'always');
    fixture.detectChanges();

    expect(component.showValueLabel).toBe(false);
    expect(component.isTooltipVisible()).toBe(false);
  });
});
