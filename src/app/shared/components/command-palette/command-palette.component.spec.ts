import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommandPaletteComponent, CommandItem } from './command-palette.component';
import { CommandPaletteService } from './command-palette.service';

describe('CommandPaletteComponent', () => {
  let component: CommandPaletteComponent;
  let fixture: ComponentFixture<CommandPaletteComponent>;
  let service: CommandPaletteService;
  let executed: string[];

  const makeItems = (): CommandItem[] => [
    {
      id: 'home',
      title: 'Go Home',
      subtitle: '/home',
      group: 'Navigation',
      keywords: ['catalog', 'start'],
      action: () => executed.push('home'),
    },
    {
      id: 'theme',
      title: 'Toggle Dark Mode',
      group: 'Actions',
      keywords: ['light', 'appearance'],
      action: () => executed.push('theme'),
    },
  ];

  beforeEach(async () => {
    executed = [];
    await TestBed.configureTestingModule({
      imports: [CommandPaletteComponent],
    }).compileComponents();

    service = TestBed.inject(CommandPaletteService);
    service.close();
    fixture = TestBed.createComponent(CommandPaletteComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', makeItems());
    fixture.componentRef.setInput('useGlobalService', true);
    fixture.detectChanges();
  });

  afterEach(() => {
    service.close();
  });

  it('toggles visibility on Ctrl+K shortcut', () => {
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.glass-dialog')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.glass-popover')).toBeNull();
  });

  it('filters commands by query and shows empty state when no matches', () => {
    service.open();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'dark';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.filteredItems().length).toBe(1);
    expect(component.filteredItems()[0].id).toBe('theme');

    input.value = 'zzzz-not-found';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.filteredItems().length).toBe(0);
    expect(fixture.nativeElement.querySelector('app-empty-state')).toBeTruthy();
  });

  it('navigates with ArrowDown and executes active item on Enter', () => {
    service.open();
    fixture.detectChanges();

    expect(component.activeIndex()).toBe(0);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(1);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(executed).toEqual(['theme']);
    expect(service.isOpen()).toBe(false);
  });

  it('closes on Escape key', () => {
    service.open();
    fixture.detectChanges();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(service.isOpen()).toBe(false);
  });
});
