import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpeedDialComponent, SpeedDialAction } from './speed-dial.component';

describe('SpeedDialComponent', () => {
  let component: SpeedDialComponent;
  let fixture: ComponentFixture<SpeedDialComponent>;

  const actions: SpeedDialAction[] = [
    { id: 'send', label: 'Send', icon: 'send' },
    { id: 'swap', label: 'Swap', icon: 'sync' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpeedDialComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SpeedDialComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('actions', actions);
    fixture.detectChanges();
  });

  it('toggles open state, emits actionClick, and closes on select', () => {
    let clicked: SpeedDialAction | undefined;
    component.actionClick.subscribe((a) => (clicked = a));

    const trigger = fixture.nativeElement.querySelector('button[aria-expanded]') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    expect(fixture.nativeElement.querySelector('.sd-root').classList.contains('is-open')).toBe(true);

    const firstAction = fixture.nativeElement.querySelector('button[role="menuitem"]') as HTMLButtonElement;
    firstAction.click();
    fixture.detectChanges();

    expect(clicked?.id).toBe('send');
    expect(component.isOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.sd-root').classList.contains('is-open')).toBe(false);
  });

  it('closes on Escape key', () => {
    component.toggle();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
  });

  it('computes directional offsets and reverse stagger delays for CSS transitions', () => {
    fixture.componentRef.setInput('direction', 'right');
    fixture.detectChanges();

    expect(component.offsetX).toBe('-16px');
    expect(component.offsetY).toBe('0px');
    expect(component.getOpenDelayMs(0)).toBe(0);
    expect(component.getOpenDelayMs(1)).toBe(35);
    expect(component.getCloseDelayMs(0)).toBe(22);
    expect(component.getCloseDelayMs(1)).toBe(0);
  });
});
