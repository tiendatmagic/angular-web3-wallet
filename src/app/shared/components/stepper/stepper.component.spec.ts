import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { StepperComponent, StepItem } from './stepper.component';

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  const sampleSteps: StepItem[] = [
    { label: 'Connect', subtitle: 'Choose wallet' },
    { label: 'Approve', subtitle: 'Sign message' },
    { label: 'Confirm', subtitle: 'Done' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepperComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    component.steps = sampleSteps;
    component.orientation = 'horizontal';
    component.activeIndex = 1;
    fixture.detectChanges();
  });

  it('should scale horizontal connector lines based on activeIndex', () => {
    const fills: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.origin-left');
    expect(fills.length).toBe(2);
    expect(fills[0].classList.contains('scale-x-100')).toBe(true);
    expect(fills[1].classList.contains('scale-x-0')).toBe(true);

    fixture.componentRef.setInput('activeIndex', 2);
    fixture.detectChanges();

    expect(fills[0].classList.contains('scale-x-100')).toBe(true);
    expect(fills[1].classList.contains('scale-x-100')).toBe(true);
  });

  it('should render active step pulse ring and icon pop-in on completed steps', () => {
    const pulses: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.animate-step-pulse');
    expect(pulses.length).toBe(1);

    const checkPopIns: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('app-icon.animate-icon-pop-in');
    expect(checkPopIns.length).toBe(1);
    expect(checkPopIns[0].getAttribute('name')).toBe('check');
  });

  it('should scale vertical connector lines when orientation is vertical', () => {
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.componentRef.setInput('activeIndex', 1);
    fixture.detectChanges();

    const fills: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.origin-top');
    expect(fills.length).toBe(2);
    expect(fills[0].classList.contains('scale-y-100')).toBe(true);
    expect(fills[1].classList.contains('scale-y-0')).toBe(true);
  });

  it('should emit activeIndexChange when clickable', () => {
    const emitted: number[] = [];
    component.activeIndexChange.subscribe((idx) => emitted.push(idx));

    component.selectStep(2);
    expect(emitted).toEqual([]);

    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();

    component.selectStep(2);
    expect(emitted).toEqual([2]);
  });
});
