import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyStateComponent } from './empty-state.component';

@Component({
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <app-empty-state iconName="search" title="Custom title" description="Custom desc">
      <button type="button" class="projected-btn">Reset</button>
    </app-empty-state>
  `,
})
class TestHostComponent {}

describe('EmptyStateComponent', () => {
  it('renders default generic labels without built-in action buttons', async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent],
    }).compileComponents();

    const fixture: ComponentFixture<EmptyStateComponent> = TestBed.createComponent(EmptyStateComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(el.querySelector('p')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(el.querySelectorAll('button').length).toBe(0);
  });

  it('still supports projected custom content via ng-content', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent?.trim()).toBe('Custom title');
    expect(el.querySelector('p')?.textContent?.trim()).toBe('Custom desc');
    expect(el.querySelector('button.projected-btn')?.textContent?.trim()).toBe('Reset');
  });

  it('applies size classes and hides description when empty string is provided', async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('description', '');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('p')).toBeNull();
    expect(el.querySelector('h3')?.classList.contains('text-base')).toBe(true);
  });
});
