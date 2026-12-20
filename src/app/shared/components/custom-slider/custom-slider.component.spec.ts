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
});
