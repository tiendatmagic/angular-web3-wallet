import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ChipInputComponent } from './chip-input.component';

describe('ChipInputComponent', () => {
  let component: ChipInputComponent;
  let fixture: ComponentFixture<ChipInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChipInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('adds tags on Enter and removes last tag on Backspace when empty', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'Ethereum';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Ethereum']);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual([]);
  });

  it('splits pasted values and deduplicates entries', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEvent, 'clipboardData', {
      value: { getData: () => 'ETH, ARB, eth\nOP' },
    });

    input.dispatchEvent(pasteEvent);
    fixture.detectChanges();

    expect(component.tags()).toEqual(['ETH', 'ARB', 'OP']);
  });

  it('rejects tags failing validateFn or exceeding maxTags', () => {
    const rejected: string[] = [];
    component.tagRejected.subscribe((v) => rejected.push(v));

    fixture.componentRef.setInput('validateFn', (tag: string) => tag.includes('@'));
    fixture.componentRef.setInput('maxTags', 1);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'invalid';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    input.value = 'a@b.com';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    input.value = 'c@d.com';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(component.tags()).toEqual(['a@b.com']);
    expect(rejected).toEqual(['invalid', 'c@d.com']);
  });

  it('shows autocomplete suggestions, hides selected tags, and supports allowCustom=false', () => {
    const rejected: string[] = [];
    component.tagRejected.subscribe((v) => rejected.push(v));

    fixture.componentRef.setInput('suggestions', [
      { value: 'ETH', label: 'Ethereum (ETH)', subtitle: 'Mainnet' },
      { value: 'ARB', label: 'Arbitrum (ARB)', subtitle: 'Layer 2' },
      { value: 'USDC', label: 'USD Coin (USDC)' },
    ]);
    fixture.componentRef.setInput('allowCustom', false);
    fixture.componentRef.setInput('value', ['ETH']);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const listbox = document.body.querySelector('[role="listbox"]');
    expect(listbox).toBeTruthy();
    expect(component.filteredSuggestions().map((s) => s.value)).toEqual(['ARB', 'USDC']);

    input.value = 'arb';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.filteredSuggestions().map((s) => s.value)).toEqual(['ARB']);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.tags()).toEqual(['ETH', 'ARB']);

    input.value = 'UNKNOWN';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.tags()).toEqual(['ETH', 'ARB']);
    expect(rejected).toContain('UNKNOWN');

    vi.useFakeTimers();
    try {
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();
      expect(document.body.querySelector('[role="listbox"]')?.classList.contains('animate-popover-out')).toBe(true);

      vi.advanceTimersByTime(120);
      expect(document.body.querySelector('[role="listbox"]')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
