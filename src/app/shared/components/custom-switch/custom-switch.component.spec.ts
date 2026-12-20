import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomSwitchComponent } from './custom-switch.component';

describe('CustomSwitchComponent', () => {
  let component: CustomSwitchComponent;
  let fixture: ComponentFixture<CustomSwitchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomSwitchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders switch role with aria-checked and toggles value', () => {
    const emitted: boolean[] = [];
    component.checkedChange.subscribe((val) => emitted.push(val));

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.getAttribute('aria-checked')).toBe('false');

    input.click();
    fixture.detectChanges();

    expect(component.checked).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('true');
    expect(emitted).toEqual([true]);
  });

  it('supports ControlValueAccessor writeValue and setDisabledState', () => {
    component.writeValue(true);
    component.setDisabledState(true);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.checked).toBe(true);
    expect(input.disabled).toBe(true);
  });

  it('renders full layout when type is full', () => {
    fixture.componentRef.setInput('type', 'full');
    fixture.componentRef.setInput('label', 'Notifications');
    fixture.componentRef.setInput('description', 'Receive wallet alerts');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Notifications');
    expect(fixture.nativeElement.textContent).toContain('Receive wallet alerts');
  });
});
