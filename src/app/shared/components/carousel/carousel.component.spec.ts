import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarouselComponent, CarouselSlide } from './carousel.component';

describe('CarouselComponent', () => {
  let component: CarouselComponent;
  let fixture: ComponentFixture<CarouselComponent>;

  const slides: CarouselSlide[] = [
    { id: 1, title: 'Slide 1', actionLabel: 'Go' },
    { id: 2, title: 'Slide 2' },
    { id: 3, title: 'Slide 3' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CarouselComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('slides', slides);
    fixture.detectChanges();
  });

  it('navigates next/prev with wrap-around loop', () => {
    expect(component.activeIndex).toBe(0);

    component.prev();
    expect(component.activeIndex).toBe(2);

    component.next();
    expect(component.activeIndex).toBe(0);
    expect(component.trackTransform()).toBe('translateX(-0%)');

    component.goTo(1);
    expect(component.trackTransform()).toBe('translateX(-100%)');
  });

  it('responds to ArrowRight and ArrowLeft keyboard navigation', () => {
    const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
    region.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.activeIndex).toBe(1);

    region.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(component.activeIndex).toBe(0);
  });

  it('emits slideAction when CTA button is clicked', () => {
    let emitted: CarouselSlide | undefined;
    component.slideAction.subscribe((s) => (emitted = s));

    const cta = fixture.nativeElement.querySelector('button[app-button]') as HTMLButtonElement;
    cta.click();
    expect(emitted?.id).toBe(1);
  });
});
