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
import { BadgeComponent } from '../badge/badge.component';
import { IconComponent } from '../icon/icon.component';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { DropdownService } from '@core/services/dropdown.service';
import { TranslationService } from '@core/services/translation.service';

export interface ChipSuggestion {
  readonly value: string;
  readonly label?: string;
  readonly subtitle?: string;
  readonly icon?: string;
  readonly badge?: string;
}

export type ChipSuggestionInput = string | ChipSuggestion;

let nextChipInputId = 0;

@Component({
  selector: 'app-chip-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BadgeComponent, IconComponent],
  templateUrl: './chip-input.component.html',
  host: {
    class: 'block w-full',
    '(document:click)': 'onDocumentClick($event)',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ChipInputComponent),
      multi: true,
    },
  ],
})
export class ChipInputComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);
  private readonly dropdownService = inject(DropdownService);
  private readonly translationService = inject(TranslationService);
  private readonly formFieldContext = inject(FORM_FIELD_CONTEXT, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly autoId = `app-chip-input-${++nextChipInputId}`;
  public readonly instanceId = 'chip_input_' + Math.random().toString(36).substring(2, 9);

  @ViewChild('containerEl') containerEl?: ElementRef<HTMLElement>;
  @ViewChild('textInput') textInput?: ElementRef<HTMLInputElement>;
  @ViewChild('suggestionsTemplate') suggestionsTemplate?: TemplateRef<unknown>;

  public readonly tags = signal<string[]>([]);
  public readonly draft = signal<string>('');
  public readonly isFocused = signal<boolean>(false);
  public readonly isSuggestionsOpen = signal<boolean>(false);
  public readonly activeSuggestionIndex = signal<number>(-1);
  public readonly panelStyle = signal<{ top: string; left: string; width: string }>({
    top: '-9999px',
    left: '-9999px',
    width: '240px',
  });

  private readonly disabledSignal = signal<boolean>(false);
  private readonly readonlySignal = signal<boolean>(false);
  private readonly invalidSignal = signal<boolean>(false);
  private readonly requiredSignal = signal<boolean>(false);
  private readonly maxTagsSignal = signal<number | undefined>(undefined);
  private readonly suggestionsSignal = signal<readonly ChipSuggestion[]>([]);
  private readonly allowDuplicatesSignal = signal<boolean>(false);
  private readonly filterLocallySignal = signal<boolean>(true);
  private readonly suggestionsLoadingSignal = signal<boolean>(false);
  private readonly allowCustomSignal = signal<boolean>(true);

  @Input() id = '';
  @Input() name = '';
  @Input() placeholder = '';
  @Input() maxLength?: number;
  @Input() separators: readonly string[] = [','];
  @Input() addOnBlur = true;
  @Input() variant: 'primary' | 'secondary' | 'neutral' = 'primary';
  @Input() validateFn?: (tag: string) => boolean;
  @Input() showSuggestionsOnFocus = true;
  @Input() minSuggestionChars = 0;

  @Input() set allowDuplicates(val: boolean) {
    this.allowDuplicatesSignal.set(Boolean(val));
  }
  get allowDuplicates(): boolean {
    return this.allowDuplicatesSignal();
  }

  @Input() set allowCustom(val: boolean) {
    this.allowCustomSignal.set(Boolean(val));
  }
  get allowCustom(): boolean {
    return this.allowCustomSignal();
  }

  @Input() set filterSuggestionsLocally(val: boolean) {
    this.filterLocallySignal.set(Boolean(val));
  }
  get filterSuggestionsLocally(): boolean {
    return this.filterLocallySignal();
  }

  @Input() set suggestionsLoading(val: boolean) {
    this.suggestionsLoadingSignal.set(Boolean(val));
    if (this.isSuggestionsOpen()) {
      this.portalRef?.detectChanges();
    }
  }
  get suggestionsLoading(): boolean {
    return this.suggestionsLoadingSignal();
  }

  @Input() set suggestions(val: readonly ChipSuggestionInput[] | null | undefined) {
    const normalized: ChipSuggestion[] = Array.isArray(val)
      ? val.map((item) => (typeof item === 'string' ? { value: item, label: item } : item))
      : [];
    this.suggestionsSignal.set(normalized);
    if (this.isSuggestionsOpen()) {
      this.syncActiveIndex();
      this.schedulePositionUpdate();
    }
  }
  get suggestions(): readonly ChipSuggestion[] {
    return this.suggestionsSignal();
  }

  @Input() set maxTags(val: number | undefined) {
    this.maxTagsSignal.set(val === undefined ? undefined : Number(val));
  }
  get maxTags(): number | undefined {
    return this.maxTagsSignal();
  }

  @Input() set value(val: readonly string[] | null | undefined) {
    this.tags.set(Array.isArray(val) ? [...val] : []);
  }
  get value(): string[] {
    return this.tags();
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

  @Output() valueChange = new EventEmitter<string[]>();
  @Output() tagAdd = new EventEmitter<string>();
  @Output() tagRemove = new EventEmitter<string>();
  @Output() tagRejected = new EventEmitter<string>();
  @Output() searchChange = new EventEmitter<string>();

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
  public readonly isLimitReached = computed(() => {
    const limit = this.maxTagsSignal();
    return limit !== undefined && this.tags().length >= limit;
  });
  public readonly hasSuggestionSource = computed(
    () => this.suggestionsSignal().length > 0 || this.suggestionsLoadingSignal()
  );

  public readonly filteredSuggestions = computed<readonly ChipSuggestion[]>(() => {
    const source = this.suggestionsSignal();
    const existing = this.tags().map((t) => t.toLowerCase());
    const q = this.draft().trim().toLowerCase();

    return source.filter((item) => {
      if (!this.allowDuplicatesSignal() && existing.includes(item.value.toLowerCase())) {
        return false;
      }
      if (!this.filterLocallySignal() || !q) {
        return true;
      }
      return (
        item.value.toLowerCase().includes(q) ||
        (item.label?.toLowerCase().includes(q) ?? false) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  public readonly emptySuggestionsText = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.autocomplete.empty_text');
  });

  public readonly loadingText = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('common.loading');
  });

  public readonly isSuggestionsClosing = signal<boolean>(false);

  private portalRef: EmbeddedViewRef<unknown> | null = null;
  private portalEl: HTMLElement | null = null;
  private exitCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollListener: ((e: Event) => void) | null = null;
  private resizeListener: (() => void) | null = null;
  private rafId: number | null = null;
  private onChange: (value: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      const activeId = this.dropdownService.activeDropdownId();
      if (this.isSuggestionsOpen() && activeId !== this.instanceId) {
        this.closeSuggestions();
      }
    });
  }

  ngOnInit(): void {
    this.formFieldContext?.registerControlId(this.resolvedId());
  }

  ngOnDestroy(): void {
    this.formFieldContext?.unregisterControlId(this.resolvedId());
    this.clearExitTimer();
    this.teardownListeners();
    this.destroyPortal();
    this.dropdownService.close(this.instanceId);
  }

  public focusInput(): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    this.textInput?.nativeElement.focus();
  }

  public onFocus(): void {
    this.isFocused.set(true);
    if (
      this.hasSuggestionSource() &&
      this.showSuggestionsOnFocus &&
      !this.isLimitReached() &&
      this.draft().trim().length >= this.minSuggestionChars
    ) {
      this.openSuggestions();
    }
  }

  public onBlur(): void {
    this.isFocused.set(false);
    if (this.addOnBlur && this.allowCustomSignal() && this.draft().trim()) {
      this.commitDraft(this.draft());
    }
    this.closeSuggestions();
    this.onTouched();
  }

  public onInput(event: Event): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    const raw = (event.target as HTMLInputElement).value;
    if (this.separators.some((sep) => sep && raw.includes(sep))) {
      this.commitMany(raw);
      return;
    }
    this.draft.set(raw);
    this.searchChange.emit(raw);

    if (
      this.hasSuggestionSource() &&
      !this.isLimitReached() &&
      raw.trim().length >= this.minSuggestionChars
    ) {
      this.openSuggestions();
      this.syncActiveIndex();
      this.portalRef?.detectChanges();
    } else if (this.isSuggestionsOpen()) {
      this.closeSuggestions();
    }
  }

  public onKeydown(event: KeyboardEvent): void {
    if (this.disabledSignal() || this.readonlySignal()) return;

    if (event.key === 'Escape' && this.isSuggestionsOpen()) {
      event.preventDefault();
      this.closeSuggestions();
      return;
    }

    if (event.key === 'ArrowDown' && this.hasSuggestionSource() && !this.isLimitReached()) {
      event.preventDefault();
      if (!this.isSuggestionsOpen()) {
        this.openSuggestions();
      }
      this.moveActiveSuggestion(1);
      return;
    }

    if (event.key === 'ArrowUp' && this.isSuggestionsOpen()) {
      event.preventDefault();
      this.moveActiveSuggestion(-1);
      return;
    }

    if (event.key === 'Enter' || this.separators.includes(event.key)) {
      if (event.key === 'Enter' && this.isSuggestionsOpen()) {
        const idx = this.activeSuggestionIndex();
        const selected = this.filteredSuggestions()[idx];
        if (selected) {
          event.preventDefault();
          this.selectSuggestion(selected);
          return;
        }
      }

      if (this.draft().trim()) {
        event.preventDefault();
        this.commitDraft(this.draft());
      } else if (event.key === 'Enter') {
        event.preventDefault();
      }
      return;
    }

    if (event.key === 'Backspace' && this.draft().length === 0 && this.tags().length > 0) {
      event.preventDefault();
      this.removeAt(this.tags().length - 1);
    }
  }

  public onPaste(event: ClipboardEvent): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    const pasted = event.clipboardData?.getData('text') || '';
    if (!pasted) return;

    const shouldSplit =
      pasted.includes('\n') || this.separators.some((sep) => sep && pasted.includes(sep));
    if (shouldSplit) {
      event.preventDefault();
      this.commitMany(pasted);
    }
  }

  public selectSuggestion(item: ChipSuggestion): void {
    if (this.disabledSignal() || this.readonlySignal()) return;
    this.draft.set('');
    if (this.textInput?.nativeElement) {
      this.textInput.nativeElement.value = '';
    }
    if (this.addSingleTag(item.value, true)) {
      this.emitChange(this.tags());
    }
    if (this.isLimitReached() || this.filteredSuggestions().length === 0) {
      this.closeSuggestions();
    } else {
      this.syncActiveIndex();
      this.schedulePositionUpdate();
    }
    this.textInput?.nativeElement.focus();
  }

  public setActiveSuggestion(index: number): void {
    this.activeSuggestionIndex.set(index);
    this.portalRef?.detectChanges();
  }

  public removeAt(index: number, event?: Event): void {
    event?.stopPropagation();
    if (this.disabledSignal() || this.readonlySignal()) return;
    const current = this.tags();
    if (index < 0 || index >= current.length) return;
    const removed = current[index];
    const next = current.filter((_, i) => i !== index);
    this.tags.set(next);
    this.tagRemove.emit(removed);
    this.emitChange(next);
    if (this.isSuggestionsOpen()) {
      this.schedulePositionUpdate();
    }
  }

  public onDocumentClick(event: MouseEvent): void {
    if (!this.isSuggestionsOpen()) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (this.elementRef.nativeElement.contains(target)) return;
    if (this.portalEl?.contains(target)) return;
    this.closeSuggestions();
  }

  public get containerClass(): string {
    if (this.disabledSignal()) {
      return 'opacity-60 cursor-not-allowed bg-slate-100/70 dark:bg-slate-950/30 border-slate-200/40 dark:border-slate-800/40';
    }
    if (this.effectiveInvalid()) {
      return 'bg-slate-100 dark:bg-slate-950/40 border-rose-500 ring-1 ring-rose-500/20';
    }
    if (this.isFocused()) {
      return 'bg-slate-100 dark:bg-slate-950/40 border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20';
    }
    return 'bg-slate-100 dark:bg-slate-950/40 border-slate-200/40 dark:border-slate-800/40 hover:bg-slate-100/90 dark:hover:bg-slate-950/55';
  }

  writeValue(value: string[] | null | undefined): void {
    this.tags.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledSignal.set(isDisabled);
    if (isDisabled) {
      this.closeSuggestions();
    }
  }

  private openSuggestions(): void {
    if (!this.isBrowser || this.disabledSignal() || this.readonlySignal()) return;
    if (this.isSuggestionsOpen() && !this.isSuggestionsClosing()) {
      this.schedulePositionUpdate();
      this.portalRef?.detectChanges();
      return;
    }
    this.clearExitTimer();
    this.isSuggestionsClosing.set(false);
    this.dropdownService.open(this.instanceId);
    this.isSuggestionsOpen.set(true);
    this.syncActiveIndex();
    this.mountPortal();
    this.updatePosition();
    this.attachListeners();
    this.schedulePositionUpdate();
  }

  private closeSuggestions(): void {
    if (!this.isSuggestionsOpen() && !this.portalRef) return;
    if (this.isSuggestionsClosing()) return;
    this.isSuggestionsOpen.set(false);
    this.activeSuggestionIndex.set(-1);
    this.teardownListeners();
    this.dropdownService.close(this.instanceId);
    if (this.portalRef && this.isBrowser) {
      this.isSuggestionsClosing.set(true);
      this.portalRef.detectChanges();
      this.exitCloseTimer = setTimeout(() => {
        this.exitCloseTimer = null;
        this.isSuggestionsClosing.set(false);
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

  private syncActiveIndex(): void {
    const count = this.filteredSuggestions().length;
    if (count === 0) {
      this.activeSuggestionIndex.set(-1);
    } else if (!this.allowCustomSignal()) {
      this.activeSuggestionIndex.set(0);
    } else if (this.activeSuggestionIndex() >= count) {
      this.activeSuggestionIndex.set(count - 1);
    }
  }

  private moveActiveSuggestion(delta: number): void {
    const total = this.filteredSuggestions().length;
    if (total === 0) return;
    const current = this.activeSuggestionIndex();
    const next = current < 0 ? (delta > 0 ? 0 : total - 1) : (current + delta + total) % total;
    this.activeSuggestionIndex.set(next);
    this.portalRef?.detectChanges();

    const target = this.portalEl?.querySelector(`[data-chip-suggestion="${next}"]`) as HTMLElement | null;
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'nearest' });
    }
  }

  private mountPortal(): void {
    if (!this.isBrowser || !this.suggestionsTemplate || this.portalRef) return;
    this.portalRef = this.vcr.createEmbeddedView(this.suggestionsTemplate);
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
    if (!this.isBrowser || !this.containerEl?.nativeElement || !this.portalEl) return;

    const triggerRect = this.containerEl.nativeElement.getBoundingClientRect();
    const panelRect = this.portalEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const margin = 8;

    const panelHeight = panelRect.height || 180;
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

  private commitDraft(raw: string): void {
    const cleaned = raw.trim();
    this.draft.set('');
    if (this.textInput?.nativeElement) {
      this.textInput.nativeElement.value = '';
    }
    if (!cleaned) return;
    if (this.addSingleTag(cleaned)) {
      this.emitChange(this.tags());
    }
  }

  private commitMany(raw: string): void {
    const escaped = this.separators
      .filter(Boolean)
      .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp(`[${escaped.join('')}\\r\\n]+`);
    const parts = raw
      .split(pattern)
      .map((p) => p.trim())
      .filter(Boolean);

    this.draft.set('');
    if (this.textInput?.nativeElement) {
      this.textInput.nativeElement.value = '';
    }

    let added = false;
    for (const part of parts) {
      if (this.addSingleTag(part)) {
        added = true;
      }
    }
    if (added) {
      this.emitChange(this.tags());
    }
  }

  private addSingleTag(tag: string, fromSuggestion = false): boolean {
    if (!fromSuggestion && !this.allowCustomSignal()) {
      const match = this.suggestionsSignal().find(
        (item) =>
          item.value.toLowerCase() === tag.toLowerCase() ||
          item.label?.toLowerCase() === tag.toLowerCase()
      );
      if (!match) {
        this.tagRejected.emit(tag);
        return false;
      }
      tag = match.value;
    }

    if (this.isLimitReached()) {
      this.tagRejected.emit(tag);
      return false;
    }
    if (this.maxLength !== undefined && tag.length > this.maxLength) {
      this.tagRejected.emit(tag);
      return false;
    }
    if (this.validateFn && !this.validateFn(tag)) {
      this.tagRejected.emit(tag);
      return false;
    }
    const existing = this.tags();
    if (!this.allowDuplicatesSignal() && existing.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      this.tagRejected.emit(tag);
      return false;
    }
    this.tags.set([...existing, tag]);
    this.tagAdd.emit(tag);
    return true;
  }

  private emitChange(next: string[]): void {
    this.valueChange.emit(next);
    this.onChange(next);
  }
}
