import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageLightboxComponent, LightboxImage } from './image-lightbox.component';

describe('ImageLightboxComponent', () => {
  let component: ImageLightboxComponent;
  let fixture: ComponentFixture<ImageLightboxComponent>;

  const mockImages: LightboxImage[] = [
    { src: 'data:image/svg+xml;utf8,<svg/>', title: 'First' },
    { src: 'data:image/svg+xml;utf8,<svg/>', title: 'Second' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageLightboxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImageLightboxComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('images', mockImages);
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
  });

  it('renders current image and cycles with next/prev and keyboard arrows', () => {
    expect(fixture.nativeElement.textContent).toContain('First');
    expect(fixture.nativeElement.textContent).toContain('1 / 2');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(component.activeIndex).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Second');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(component.activeIndex).toBe(0);
  });

  it('zooms, rotates, and resets transform', () => {
    component.zoomIn();
    component.rotateRight();
    fixture.detectChanges();
    expect(component.zoomPercent()).toBe(125);
    expect(component.rotation()).toBe(90);

    component.resetTransform();
    fixture.detectChanges();
    expect(component.zoomPercent()).toBe(100);
    expect(component.rotation()).toBe(0);
  });

  it('emits close on Escape key', () => {
    let closedCount = 0;
    component.closed.subscribe(() => closedCount++);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(closedCount).toBe(1);
    expect(component.isOpen).toBe(false);
  });
});
