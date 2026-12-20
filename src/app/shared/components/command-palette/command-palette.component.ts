import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ChangeDetectionStrategy,
  DestroyRef,
  OnInit,
  inject,
  signal,
  computed,
  effect,
  untracked,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { KbdComponent } from '../kbd/kbd.component';
import { BadgeComponent } from '../badge/badge.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { CommandPaletteService } from './command-palette.service';
import { TranslationService } from '@core/services/translation.service';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export interface CommandItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly group: string;
  readonly icon?: string;
  readonly shortcut?: readonly string[];
  readonly keywords?: readonly string[];
  readonly badge?: string;
  readonly disabled?: boolean;
  readonly action: () => void;
}

export interface CommandGroup {
  readonly name: string;
  readonly items: readonly { item: CommandItem; flatIndex: number }[];
}

const PALETTE_EXIT_DURATION_MS = 150;

@Component({
  selector: 'app-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, KbdComponent, BadgeComponent, EmptyStateComponent, TranslatePipe],
  templateUrl: './command-palette.component.html',
  host: {
    class: 'block',
  },
})
export class CommandPaletteComponent implements OnInit {
  private readonly service = inject(CommandPaletteService);
  private readonly translationService = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;
  @ViewChildren('optionEl') optionEls?: QueryList<ElementRef<HTMLButtonElement>>;

  @Input() set items(val: readonly CommandItem[]) {
    this.itemsSignal.set(val || []);
  }
  get items(): readonly CommandItem[] {
    return this.itemsSignal();
  }

  @Input() placeholder = '';
  @Input() emptyTitle = '';
  @Input() emptyDescription = '';
  @Input() enableGlobalShortcut = true;
  @Input() useGlobalService = false;

  @Input() set isOpen(val: boolean) {
    this.controlledOpenSignal.set(Boolean(val));
  }
  get isOpen(): boolean {
    return this.useGlobalService ? this.service.isOpen() : this.controlledOpenSignal();
  }

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() commandSelect = new EventEmitter<CommandItem>();

  private readonly itemsSignal = signal<readonly CommandItem[]>([]);
  private readonly controlledOpenSignal = signal<boolean>(false);

  public readonly query = signal<string>('');
  public readonly activeIndex = signal<number>(0);
  public readonly isVisible = signal<boolean>(false);
  public readonly isClosing = signal<boolean>(false);

  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private lastOpenState = false;

  public readonly effectivePlaceholder = computed(() => {
    this.translationService.currentLang();
    return this.placeholder || this.translationService.t('cards.command_palette.search_placeholder');
  });

  public readonly effectiveEmptyTitle = computed(() => {
    this.translationService.currentLang();
    return this.emptyTitle || this.translationService.t('cards.command_palette.empty_title');
  });

  public readonly effectiveEmptyDescription = computed(() => {
    this.translationService.currentLang();
    return this.emptyDescription || this.translationService.t('cards.command_palette.empty_desc');
  });

  public readonly footerLabels = computed(() => {
    this.translationService.currentLang();
    return {
      navigate: this.translationService.t('cards.command_palette.hint_navigate'),
      select: this.translationService.t('cards.command_palette.hint_select'),
      close: this.translationService.t('cards.command_palette.hint_close'),
      results: this.translationService.t('cards.command_palette.results_label'),
    };
  });

  public readonly filteredItems = computed<readonly CommandItem[]>(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.itemsSignal();
    if (!q) return list;

    return list.filter((item) => {
      if (item.title.toLowerCase().includes(q)) return true;
      if (item.subtitle?.toLowerCase().includes(q)) return true;
      if (item.group.toLowerCase().includes(q)) return true;
      return item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
    });
  });

  public readonly groupedItems = computed<readonly CommandGroup[]>(() => {
    const flat = this.filteredItems();
    const groupMap = new Map<string, { item: CommandItem; flatIndex: number }[]>();

    flat.forEach((item, flatIndex) => {
      const bucket = groupMap.get(item.group) ?? [];
      bucket.push({ item, flatIndex });
      groupMap.set(item.group, bucket);
    });

    return Array.from(groupMap.entries()).map(([name, items]) => ({ name, items }));
  });

  constructor() {
    effect(() => {
      const open = this.useGlobalService ? this.service.isOpen() : this.controlledOpenSignal();
      if (open === this.lastOpenState) return;
      this.lastOpenState = open;
      untracked(() => this.syncVisibility(open));
    });

    this.destroyRef.onDestroy(() => {
      this.clearTimers();
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    const onKeydown = (event: KeyboardEvent) => {
      const isCmdK = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
      if (this.enableGlobalShortcut && isCmdK) {
        event.preventDefault();
        event.stopPropagation();
        this.toggleOpen();
        return;
      }

      if (!this.isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.moveActive(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.moveActive(-1);
      } else if (event.key === 'Enter') {
        const active = this.filteredItems()[this.activeIndex()];
        if (active && !active.disabled) {
          event.preventDefault();
          this.selectItem(active);
        }
      }
    };

    window.addEventListener('keydown', onKeydown);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onKeydown);
    });
  }

  public toggleOpen(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  public open(): void {
    if (this.useGlobalService) {
      this.service.open();
    } else {
      this.controlledOpenSignal.set(true);
      this.isOpenChange.emit(true);
    }
  }

  public close(): void {
    if (this.useGlobalService) {
      this.service.close();
    } else {
      this.controlledOpenSignal.set(false);
      this.isOpenChange.emit(false);
    }
  }

  public onQueryInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
    this.activeIndex.set(0);
  }

  public clearQuery(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.searchInput?.nativeElement.focus();
  }

  public selectItem(item: CommandItem): void {
    if (item.disabled) return;
    this.close();
    this.commandSelect.emit(item);
    item.action();
  }

  public setActiveIndex(index: number): void {
    this.activeIndex.set(index);
  }

  private moveActive(delta: number): void {
    const total = this.filteredItems().length;
    if (total === 0) return;
    const next = (this.activeIndex() + delta + total) % total;
    this.activeIndex.set(next);
    this.scrollActiveIntoView(next);
  }

  private scrollActiveIntoView(index: number): void {
    const els = this.optionEls?.toArray();
    const target = els?.find((el) => el.nativeElement.dataset['index'] === String(index));
    const el = target?.nativeElement;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  private syncVisibility(open: boolean): void {
    this.clearTimers();

    if (open) {
      this.query.set('');
      this.activeIndex.set(0);
      this.isVisible.set(true);
      this.isClosing.set(false);
      this.focusTimer = setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      }, 20);
    } else if (this.isVisible()) {
      this.isClosing.set(true);
      this.closeTimer = setTimeout(() => {
        this.isVisible.set(false);
        this.isClosing.set(false);
        this.closeTimer = null;
      }, PALETTE_EXIT_DURATION_MS);
    }
  }

  private clearTimers(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }
  }
}
