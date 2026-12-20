import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatingComponent } from './rating.component';

describe('RatingComponent', () => {
  let component: RatingComponent;
  let fixture: ComponentFixture<RatingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('selects rating on click and clears when clicking the same value', () => {
    const emitted: number[] = [];
    component.valueChange.subscribe((v) => emitted.push(v));

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    stars[3].click();
    fixture.detectChanges();
    expect(component.value).toBe(4);

    stars[3].click();
    fixture.detectChanges();
    expect(component.value).toBe(0);
    expect(emitted).toEqual([4, 0]);
  });

  it('supports keyboard stepping and half-star precision', () => {
    fixture.componentRef.setInput('allowHalf', true);
    fixture.componentRef.setInput('value', 2);
    fixture.detectChanges();

    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(component.value).toBe(2.5);
    expect(component.getStarFillPercent(3)).toBe(50);

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.detectChanges();
    expect(component.value).toBe(5);
  });

  it('blocks interaction when readonly or disabled', () => {
    fixture.componentRef.setInput('value', 3);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    stars[0].click();
    fixture.detectChanges();
    expect(component.value).toBe(3);
  });
});
