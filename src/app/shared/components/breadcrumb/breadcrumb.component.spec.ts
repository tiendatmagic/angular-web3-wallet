import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { BreadcrumbComponent } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
  });

  it('should constrain host width and enable horizontal scrolling on nav', () => {
    component.items = [
      { label: 'Section One', url: '/one' },
      { label: 'Section Two', url: '/two' },
      { label: 'Current Page' }
    ];
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.classList.contains('min-w-0')).toBe(true);
    expect(host.classList.contains('max-w-full')).toBe(true);

    const nav = host.querySelector('nav');
    expect(nav).toBeTruthy();
    expect(nav?.classList.contains('overflow-x-auto')).toBe(true);
    expect(nav?.classList.contains('max-w-full')).toBe(true);
    expect(nav?.classList.contains('min-w-0')).toBe(true);
  });

  it('should not render a leading separator when showHome is false', () => {
    component.showHome = false;
    component.items = [
      { label: 'Dashboard', url: '/home' },
      { label: 'UI Kit', url: '/home' },
      { label: 'Components' }
    ];
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const separators = nav.querySelectorAll('span.mx-2');
    expect(separators.length).toBe(2);
    expect(nav.firstElementChild?.tagName).toBe('A');
  });

  it('should translate vertical wheel events into horizontal scroll when overflowing', () => {
    component.items = [{ label: 'A', url: '/a' }, { label: 'B' }];
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    Object.defineProperty(nav, 'scrollWidth', { value: 600, configurable: true });
    Object.defineProperty(nav, 'clientWidth', { value: 200, configurable: true });
    nav.scrollLeft = 0;

    const event = new WheelEvent('wheel', { deltaY: 120, deltaX: 0, cancelable: true });
    nav.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(nav.scrollLeft).toBe(120);
  });
});
