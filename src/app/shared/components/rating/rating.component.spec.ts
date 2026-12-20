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

  it('distinguishes committed half-star from hover preview when hovering higher', () => {
    fixture.componentRef.setInput('allowHalf', true);
    fixture.componentRef.setInput('showValue', true);
    fixture.componentRef.setInput('value', 3.5);
    fixture.detectChanges();

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    vi.spyOn(stars[3], 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 24,
      top: 0,
      right: 24,
      bottom: 24,
      height: 24,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    stars[3].dispatchEvent(new PointerEvent('pointermove', { clientX: 20 }));
    fixture.detectChanges();

    const state4 = component.starStates()[3];
    expect(component.isHoverPreviewActive()).toBe(true);
    expect(state4.solidPercent).toBe(50);
    expect(state4.previewAddLeft).toBe('50%');
    expect(state4.previewAddWidth).toBe('50%');
    expect(state4.previewAddJustify).toBe('end');
    expect(state4.isHoveredStar).toBe(true);
    expect(component.hoverHintText()).toBe('3.5 → 4');

    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
    expect(slider.getAttribute('aria-valuenow')).toBe('3.5');
    expect(fixture.nativeElement.querySelector('.decoration-dashed')).toBeNull();
    expect(fixture.nativeElement.querySelector('.italic')).not.toBeNull();
  });

  it('shows fading ghost slices when hovering lower than committed value', () => {
    fixture.componentRef.setInput('value', 4);
    fixture.detectChanges();

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    stars[1].dispatchEvent(new PointerEvent('pointermove', { clientX: 12 }));
    fixture.detectChanges();

    expect(component.starStates()[1].solidPercent).toBe(100);
    expect(component.starStates()[1].isHoveredStar).toBe(true);
    expect(component.starStates()[2].solidPercent).toBe(0);
    expect(component.starStates()[2].previewRemoveWidth).toBe('100%');
    expect(component.starStates()[3].previewRemoveWidth).toBe('100%');
    expect(component.hoverHintText()).toBe('4 → 2');
  });

  it('renders uncommitted hover stars as preview when value is 0', () => {
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    stars[2].dispatchEvent(new PointerEvent('pointermove', { clientX: 12 }));
    fixture.detectChanges();

    expect(component.starStates()[0].solidPercent).toBe(0);
    expect(component.starStates()[0].previewAddWidth).toBe('100%');
    expect(component.starStates()[2].previewAddWidth).toBe('100%');
    expect(component.starStates()[2].isHoveredStar).toBe(true);
    expect(component.hoverHintText()).toContain('3 / 5');
  });

  it('confirms committed state immediately on click and shows clear cue on re-hover', () => {
    fixture.componentRef.setInput('allowClear', true);
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();

    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;

    stars[3].dispatchEvent(new PointerEvent('pointermove', { clientX: 12 }));
    stars[3].click();
    fixture.detectChanges();

    expect(component.value).toBe(4);
    expect(component.isHoverPreviewActive()).toBe(false);
    expect(component.starStates()[3].solidPercent).toBe(100);
    expect(component.starStates()[3].isClearDimmed).toBe(false);

    slider.dispatchEvent(new MouseEvent('mouseleave'));
    stars[3].dispatchEvent(new PointerEvent('pointermove', { clientX: 12 }));
    fixture.detectChanges();

    expect(component.isClearPreview()).toBe(true);
    expect(component.starStates()[3].isClearDimmed).toBe(true);
    expect(component.hoverHintText().length).toBeGreaterThan(0);

    fixture.componentRef.setInput('allowClear', false);
    fixture.detectChanges();
    expect(component.isHoverPreviewActive()).toBe(false);
  });

  it('disables tooltip hint by default and shows appTooltip when showHoverHint is true', () => {
    fixture.componentRef.setInput('allowHalf', true);
    fixture.componentRef.setInput('value', 3.5);
    fixture.detectChanges();

    const stars = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    vi.spyOn(stars[3], 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 24,
      top: 0,
      right: 24,
      bottom: 24,
      height: 24,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    expect(component.showHoverHint).toBe(false);
    stars[3].dispatchEvent(new MouseEvent('mouseenter'));
    stars[3].dispatchEvent(new PointerEvent('pointermove', { clientX: 20 }));
    fixture.detectChanges();
    expect(document.querySelector('[data-placement]')).toBeNull();

    stars[3].dispatchEvent(new MouseEvent('mouseleave'));
    fixture.componentRef.setInput('showHoverHint', true);
    fixture.detectChanges();

    stars[3].dispatchEvent(new MouseEvent('mouseenter'));
    stars[3].dispatchEvent(new PointerEvent('pointermove', { clientX: 20 }));
    fixture.detectChanges();

    const tip = document.querySelector('[data-placement]') as HTMLElement | null;
    expect(tip).not.toBeNull();
    expect(tip?.textContent).toContain('3.5 → 4');

    stars[3].click();
    fixture.detectChanges();
    expect(document.querySelector('[data-placement]')).toBeNull();
  });
});
