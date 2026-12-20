import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AutocompleteComponent, AutocompleteOption } from './autocomplete.component';
import { DropdownService } from '@core/services/dropdown.service';

describe('AutocompleteComponent', () => {
  let component: AutocompleteComponent;
  let fixture: ComponentFixture<AutocompleteComponent>;
  let dropdownService: DropdownService;

  const mockOptions: AutocompleteOption[] = [
    { value: 'ETH', label: 'Ethereum (ETH)', subtitle: 'Mainnet', meta: '$3,420' },
    { value: 'ARB', label: 'Arbitrum (ARB)', subtitle: 'Layer 2', meta: '$1.18' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutocompleteComponent],
    }).compileComponents();

    dropdownService = TestBed.inject(DropdownService);
    dropdownService.closeAll();
    fixture = TestBed.createComponent(AutocompleteComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', mockOptions);
    fixture.componentRef.setInput('debounceMs', 0);
    fixture.detectChanges();
  });

  afterEach(() => {
    dropdownService.closeAll();
    document.querySelectorAll('[role="listbox"]').forEach((el) => el.remove());
  });

  it('opens portal listbox on focus and filters locally', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    expect(document.body.querySelector('[role="listbox"]')).toBeTruthy();
    expect(component.filteredOptions().length).toBe(2);

    input.value = 'arb';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.filteredOptions().length).toBe(1);
    expect(component.filteredOptions()[0].value).toBe('ARB');
  });

  it('navigates with ArrowDown and selects option on Enter', () => {
    vi.useFakeTimers();
    try {
      let selected: AutocompleteOption | undefined;
      component.optionSelect.subscribe((opt) => (selected = opt));

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(selected?.value).toBe('ARB');
      expect(component.query()).toBe('Arbitrum (ARB)');
      expect(document.body.querySelector('[role="listbox"]')?.classList.contains('animate-popover-out')).toBe(true);

      vi.advanceTimersByTime(120);
      expect(document.body.querySelector('[role="listbox"]')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('emits searchChange and clears input cleanly', () => {
    const queries: string[] = [];
    component.searchChange.subscribe((q) => queries.push(q));

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'eth';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(queries).toContain('eth');

    const clearBtn = fixture.nativeElement.querySelector('button[aria-label="Clear"]') as HTMLButtonElement;
    clearBtn.click();
    fixture.detectChanges();

    expect(component.query()).toBe('');
  });
});
