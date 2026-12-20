import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonGroupComponent } from './button-group.component';
import { SplitButtonComponent } from './split-button.component';

describe('ButtonGroupComponent & SplitButtonComponent', () => {
  it('supports single and multi toggle selection in ButtonGroupComponent', () => {
    const fixture: ComponentFixture<ButtonGroupComponent<string>> =
      TestBed.createComponent(ButtonGroupComponent<string>);
    const component = fixture.componentInstance;

    const emitted: (string | string[])[] = [];
    component.valueChange.subscribe((v) => emitted.push(v));

    fixture.componentRef.setInput('options', [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    fixture.detectChanges();
    expect(emitted[emitted.length - 1]).toBe('a');

    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('value', ['a']);
    fixture.detectChanges();

    buttons[1].click();
    fixture.detectChanges();
    expect(emitted[emitted.length - 1]).toEqual(['a', 'b']);

    buttons[0].click();
    fixture.detectChanges();
    expect(emitted[emitted.length - 1]).toEqual(['b']);
  });

  it('emits actionClick on primary button click in SplitButtonComponent', () => {
    const fixture: ComponentFixture<SplitButtonComponent> =
      TestBed.createComponent(SplitButtonComponent);
    const component = fixture.componentInstance;
    let clicked = 0;
    component.actionClick.subscribe(() => clicked++);

    fixture.componentRef.setInput('label', 'Send');
    fixture.componentRef.setInput('items', [{ id: '1', label: 'Fast' }]);
    fixture.detectChanges();

    const primaryBtn = fixture.nativeElement.querySelector('button[data-split-primary]') as HTMLButtonElement;
    primaryBtn.click();
    expect(clicked).toBe(1);
  });

  it('rotates toggle chevron and sets aria-expanded when dropdown toggles in SplitButtonComponent', () => {
    const fixture: ComponentFixture<SplitButtonComponent> =
      TestBed.createComponent(SplitButtonComponent);
    fixture.componentRef.setInput('label', 'Send');
    fixture.componentRef.setInput('items', [{ id: '1', label: 'Fast' }]);
    fixture.detectChanges();

    const toggleBtn = fixture.nativeElement.querySelector(
      'button[dropdown-trigger]'
    ) as HTMLButtonElement;
    const chevron = toggleBtn.querySelector('app-icon') as HTMLElement;

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(chevron.classList.contains('rotate-180')).toBe(false);

    toggleBtn.click();
    fixture.detectChanges();

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(chevron.classList.contains('rotate-180')).toBe(true);

    toggleBtn.click();
    fixture.detectChanges();

    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(chevron.classList.contains('rotate-180')).toBe(false);
  });
});
