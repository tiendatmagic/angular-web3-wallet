import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  TemplateRef,
  ViewContainerRef,
  EmbeddedViewRef,
  forwardRef,
  inject,
  signal,
  computed,
  effect,
  OnInit,
  OnDestroy,
  NgZone,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { DropdownService } from '@core/services/dropdown.service';
import { TranslationService } from '@core/services/translation.service';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export interface AutocompleteOption {
  readonly value: string | number;
  readonly label: string;
  readonly subtitle?: string;
  readonly meta?: string;
  readonly icon?: string;
  readonly badge?: string;
  readonly disabled?: boolean;
}

let nextAutocompleteId = 0;

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, BadgeComponent, TranslatePipe],
  templateUrl: './autocomplete.component.html',
  host: {
    class: 'block w-full',
    '(document:click)': 'onDocumentClick($event)',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true,
    },
  ],
})
export class AutocompleteComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);
  private readonly dropdownService = inject(DropdownService);
  private readonly translationService = inject(TranslationService);
  private readonly formFieldContext = inject(FORM_FIELD_CONTEXT, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly autoId = `app-autocomplete-${++nextAutocompleteId}`;
  public readonly instanceId = 'autocomplete_' + Math.random().toString(36).substring(2, 9);

  @ViewChild('inputWrapper') inputWrapper?: ElementRef<HTMLElement>;
  @ViewChild('inputEl') inputEl?: ElementRef<HTMLInputElement>;
  @ViewChild('dropdownTemplate') dropdownTemplate?: TemplateRef<unknown>;

  public readonly query = signal<string>('');
  public readonly isOpen = signal<boolean>(false);
  public readonly isClosing = signal<boolean>(false);
  public readonly activeIndex = signal<number>(-1);
  public readonly panelStyle = signal<{ top: string; left: string; width: string }>({
    top: '-9999px',
    left: '-9999px',
    width: '240px',
  });

  private readonly optionsSignal = signal<readonly AutocompleteOption[]>([]);
  private readonly disabledSignal = signal<boolean>(false);
  private readonly readonlySignal = signal<boolean>(false);
  private readonly invalidSignal = signal<boolean>(false);
  private readonly requiredSignal = signal<boolean>(false);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly filterLocallySignal = signal<boolean>(true);
  private readonly minCharsSignal = signal<number>(0);

  @Input() id = '';
  @Input() name = '';
  @Input() placeholder = '';
  @Input() emptyText = '';
  @Input() prefixIcon = 'search';
  @Input() clearable = true;
  @Input() allowCustomValue = true;
  @Input() debounceMs = 250;

  @Input() set options(val: readonly AutocompleteOption[] | null | undefined) {
    this.optionsSignal.set(Array.isArray(val) ? val : []);
    if (this.isOpen()) {
      this.activeIndex.set(this.filteredOptions().length > 0 ? 0 : -1);
      this.schedulePositionUpdate();
    }
  }
  get options(): readonly AutocompleteOption[] {
    return this.optionsSignal();
  }

  @Input() set value(val: string | number | null | undefined) {
    this.query.set(val === null || val === undefined ? '' : String(val));
  }
  get value(): string {
    return this.query();
  }

  @Input() set loading(val: boolean) {
    this.loadingSignal.set(Boolean(val));
    if (this.isOpen()) {
      this.portalRef?.detectChanges();
    }
  }
  get loading(): boolean {
    return this.loadingSignal();
  }

  @Input() set filterLocally(val: boolean) {
    this.filterLocallySignal.set(Boolean(val));
  }
  get filterLocally(): boolean {
    return this.filterLocallySignal();
  }

  @Input() set minChars(val: number) {
    this.minCharsSignal.set(Math.max(0, Number(val) || 0));
  }
  get minChars(): number {
    return this.minCharsSignal();
  }

  @Input() set disabled(val: boolean) {
    this.disabledSignal.set(Boolean(val));
  }
  get disabled(): boolean {
    return this.disabledSignal();
  }

  @Input() set readonly(val: boolean) {
    this.readonlySignal.set(Boolean(val));
  }
  get readonly(): boolean {
    return this.readonlySignal();
  }

  @Input() set invalid(val: boolean) {
    this.invalidSignal.set(Boolean(val));
  }
  get invalid(): boolean {
    return this.invalidSignal();
  }

  @Input() set required(val: boolean) {
    this.requiredSignal.set(Boolean(val));
  }
  get required(): boolean {
    return this.requiredSignal();
  }

  @Output() valueChange = new EventEmitter<string>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() optionSelect = new EventEmitter<AutocompleteOption>();
  @Output() cleared = new EventEmitter<void>();

  public readonly resolvedId = computed(() => this.id || this.autoId);
  public readonly effectiveInvalid = computed(
    () => this.invalidSignal() || Boolean(this.formFieldContext?.hasError())
  );
  public readonly effectiveRequired = computed(
    () => this.requiredSignal() || Boolean(this.formFieldContext?.isRequired())
  );
  public readonly describedBy = computed(
    () => this.formFieldContext?.errorId() ?? this.formFieldContext?.hintId() ?? null
  );
  public readonly effectiveEmptyText = computed(() => {
    this.translationService.currentLang();
    return this.emptyText || this.translationService.t('cards.autocomplete.empty_text');
  });
  public readonly loadingText = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('common.loading');
  });

  public readonly filteredOptions = computed<readonly AutocompleteOption[]>(() => {
    const list = this.optionsSignal();
    const q = this.query().trim().toLowerCase();
    if (!this.filterLocallySignal() || !q) return list;

    return list.filter((opt) => {
      if (opt.label.toLowerCase().includes(q)) return true;
      if (opt.subtitle?.toLowerCase().includes(q)) return true;
      if (opt.meta?.toLowerCase().includes(q)) return true;
      return String(opt.value).toLowerCase().includes(q);
    });
  });

  private portalRef: EmbeddedViewRef<unknown> | null = null;
  private portalEl: HTMLElement | null = null;
  private exitCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollListener: ((e: Event) => void) | null = null;
  private resizeListener: (() => void) | null = null;
  private rafId: number | null = null;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      const activeId = this.dropdownService.activeDropdownId();
      if (this.isOpen() && activeId !== this.instanceId) {
        this.closeDropdown();
      }
    });
  }

  ngOnInit(): void {
    this.formFieldContext?.registerControlId(this.resolvedId());
  }

  ngOnDestroy(): void {
    this.formFieldContext?.unregisterControlId(this.resolvedId());
    this.clearDebounce();
    this.clearExitTimer();
    this.teardownListeners();
    this.destroyPortal();
    this.dropdownService.close(this.instanceId);
  }

  public onFocus(): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    if (this.query().trim().length >= this.minCharsSignal()) {
      this.openDropdown();
    }
  }

  public onBlur(): void {
    this.onTouched();
  }

  public onInput(event: Event): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    const raw = (event.target as HTMLInputElement).value;
    this.query.set(raw);
    this.activeIndex.set(0);

    if (this.allowCustomValue) {
      this.valueChange.emit(raw);
      this.onChange(raw);
    }

    if (raw.trim().length >= this.minCharsSignal()) {
      this.openDropdown();
      this.emitDebouncedSearch(raw);
    } else {
      this.closeDropdown();
      this.emitDebouncedSearch(raw);
    }
  }

  public onKeydown(event: KeyboardEvent): void {
    if (this.disabledSignal() || this.readonlySignal()) return;

    if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.closeDropdown();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.openDropdown();
        return;
      }
      this.moveActive(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) return;
      this.moveActive(-1);
      return;
    }

    if (event.key === 'Enter' && this.isOpen()) {
      const idx = this.activeIndex();
      const target = this.filteredOptions()[idx];
      if (target && !target.disabled) {
        event.preventDefault();
        this.selectOption(target);
      }
    }
  }

  public selectOption(option: AutocompleteOption): void {
    if (option.disabled) return;
    this.clearDebounce();
    this.query.set(option.label);
    if (this.inputEl?.nativeElement) {
      this.inputEl.nativeElement.value = option.label;
    }
    this.valueChange.emit(String(option.value));
    this.onChange(String(option.value));
    this.optionSelect.emit(option);
    this.closeDropdown();
    this.onTouched();
  }

  public clear(event: Event): void {
    event.stopPropagation();
    if (this.disabledSignal() || this.readonlySignal()) return;
    this.clearDebounce();
    this.query.set('');
    if (this.inputEl?.nativeElement) {
      this.inputEl.nativeElement.value = '';
      this.inputEl.nativeElement.focus();
    }
    this.valueChange.emit('');
    this.searchChange.emit('');
    this.onChange('');
    this.cleared.emit();
    if (this.minCharsSignal() === 0) {
      this.openDropdown();
    } else {
      this.closeDropdown();
    }
  }

  public onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (this.elementRef.nativeElement.contains(target)) return;
    if (this.portalEl?.contains(target)) return;
    this.closeDropdown();
  }

  public openDropdown(): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    if (this.isOpen() && !this.isClosing()) {
      this.schedulePositionUpdate();
      this.portalRef?.detectChanges();
      return;
    }
    this.clearExitTimer();
    this.isClosing.set(false);
    this.dropdownService.open(this.instanceId);
    this.isOpen.set(true);
    this.activeIndex.set(this.filteredOptions().length > 0 ? 0 : -1);
    this.mountPortal();
    this.updatePosition();
    this.attachListeners();
    this.schedulePositionUpdate();
  }

  public closeDropdown(): void {
    if (!this.isOpen() && !this.portalRef) return;
    if (this.isClosing()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.teardownListeners();
    this.dropdownService.close(this.instanceId);
    if (this.portalRef && this.isBrowser) {
      this.isClosing.set(true);
      this.portalRef.detectChanges();
      this.exitCloseTimer = setTimeout(() => {
        this.exitCloseTimer = null;
        this.isClosing.set(false);
        this.destroyPortal();
        this.cdr.markForCheck();
      }, 120);
    } else {
      this.destroyPortal();
    }
    this.cdr.markForCheck();
  }

  private clearExitTimer(): void {
    if (this.exitCloseTimer !== null) {
      clearTimeout(this.exitCloseTimer);
      this.exitCloseTimer = null;
    }
  }

  public setActiveIndex(index: number): void {
    this.activeIndex.set(index);
    this.portalRef?.detectChanges();
  }

  writeValue(value: string | number | null | undefined): void {
    this.query.set(value === null || value === undefined ? '' : String(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledSignal.set(isDisabled);
    if (isDisabled) {
      this.closeDropdown();
    }
  }

  private emitDebouncedSearch(value: string): void {
    this.clearDebounce();
    if (this.debounceMs <= 0) {
      this.searchChange.emit(value);
      return;
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.searchChange.emit(value);
    }, this.debounceMs);
  }

  private clearDebounce(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  private moveActive(delta: number): void {
    const total = this.filteredOptions().length;
    if (total === 0) return;
    const current = this.activeIndex();
    const next = current < 0 ? 0 : (current + delta + total) % total;
    this.activeIndex.set(next);
    this.portalRef?.detectChanges();

    const target = this.portalEl?.querySelector(`[data-option-index="${next}"]`) as HTMLElement | null;
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'nearest' });
    }
  }

  private mountPortal(): void {
    if (!this.isBrowser || !this.dropdownTemplate || this.portalRef) return;
    this.portalRef = this.vcr.createEmbeddedView(this.dropdownTemplate);
    this.portalRef.detectChanges();

    for (const node of this.portalRef.rootNodes) {
      if (node instanceof HTMLElement) {
        this.portalEl = node;
        document.body.appendChild(node);
        break;
      }
    }
  }

  private destroyPortal(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.portalRef) {
      this.portalRef.destroy();
      this.portalRef = null;
    }
    this.portalEl = null;
  }

  private attachListeners(): void {
    if (!this.isBrowser) return;
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = () => this.schedulePositionUpdate();
      this.resizeListener = () => this.schedulePositionUpdate();
      window.addEventListener('scroll', this.scrollListener, true);
      window.addEventListener('resize', this.resizeListener);
    });
  }

  private teardownListeners(): void {
    if (!this.isBrowser) return;
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener, true);
      this.scrollListener = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
  }

  private schedulePositionUpdate(): void {
    if (!this.isBrowser) return;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.updatePosition();
    });
  }

  private updatePosition(): void {
    if (!this.isBrowser || !this.inputWrapper?.nativeElement || !this.portalEl) return;

    const triggerRect = this.inputWrapper.nativeElement.getBoundingClientRect();
    const panelRect = this.portalEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const margin = 8;

    const panelHeight = panelRect.height || 200;
    let top = triggerRect.bottom + gap;
    if (top + panelHeight + margin > vh && triggerRect.top - gap - panelHeight - margin >= 0) {
      top = triggerRect.top - gap - panelHeight;
    }

    const width = Math.min(Math.max(triggerRect.width, 200), vw - margin * 2);
    const left = Math.max(margin, Math.min(triggerRect.left, vw - width - margin));

    this.panelStyle.set({
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(width)}px`,
    });
    this.portalRef?.detectChanges();
  }
}
