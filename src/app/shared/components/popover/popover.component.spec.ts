import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { vi } from 'vitest';
import { PopoverComponent } from './popover.component';
import { PopconfirmComponent } from './popconfirm.component';
import { DropdownService } from '@core/services/dropdown.service';

@Component({
  standalone: true,
  imports: [PopoverComponent, PopconfirmComponent],
  template: `
    <app-popover [title]="'Test Title'" placement="bottom" [showClose]="true">
      <button popover-trigger id="trigger-btn" type="button">Open</button>
      <p id="popover-body">Rich body</p>
    </app-popover>

    <app-popconfirm
      title="Delete item?"
      description="Cannot undo"
      variant="danger"
      (confirmed)="confirmCount = confirmCount + 1"
      (cancelled)="cancelCount = cancelCount + 1"
    >
      <button id="delete-btn" type="button">Delete</button>
    </app-popconfirm>
  `,
})
class TestHostComponent {
  confirmCount = 0;
  cancelCount = 0;
}

describe('PopoverComponent & PopconfirmComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let dropdownService: DropdownService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    dropdownService = TestBed.inject(DropdownService);
    dropdownService.closeAll();
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    dropdownService.closeAll();
    document.querySelectorAll('[role="dialog"]').forEach((el) => el.remove());
  });

  it('opens popover in document body portal on trigger click and closes with exit animation on Escape', () => {
    vi.useFakeTimers();
    const trigger = fixture.nativeElement.querySelector('#trigger-btn') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement | null;
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('Test Title');
    expect(dialog?.textContent).toContain('Rich body');
    expect(dialog?.classList.contains('animate-popover-in-bottom')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(dialog?.classList.contains('animate-popover-out')).toBe(true);
    vi.advanceTimersByTime(120);
    fixture.detectChanges();

    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('closes popover when clicking outside', () => {
    vi.useFakeTimers();
    const trigger = fixture.nativeElement.querySelector('#trigger-btn') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    vi.advanceTimersByTime(120);
    fixture.detectChanges();

    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('emits confirmed and closes when clicking confirm in PopconfirmComponent', () => {
    vi.useFakeTimers();
    const deleteBtn = fixture.nativeElement.querySelector('#delete-btn') as HTMLButtonElement;
    deleteBtn.click();
    fixture.detectChanges();

    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).toBeTruthy();
    expect(dialog.textContent).toContain('Delete item?');

    const buttons = dialog.querySelectorAll('button');
    const confirmBtn = buttons[buttons.length - 1] as HTMLButtonElement;
    confirmBtn.click();
    fixture.detectChanges();

    expect(host.confirmCount).toBe(1);
    vi.advanceTimersByTime(120);
    fixture.detectChanges();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('emits cancelled and closes when clicking cancel in PopconfirmComponent', () => {
    vi.useFakeTimers();
    const deleteBtn = fixture.nativeElement.querySelector('#delete-btn') as HTMLButtonElement;
    deleteBtn.click();
    fixture.detectChanges();

    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    const cancelBtn = dialog.querySelectorAll('button')[0] as HTMLButtonElement;
    cancelBtn.click();
    fixture.detectChanges();

    expect(host.cancelCount).toBe(1);
    vi.advanceTimersByTime(120);
    fixture.detectChanges();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });
});
