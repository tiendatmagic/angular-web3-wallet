import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { TranslationService } from '@core/services/translation.service';

export interface SpeedDialAction {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly variant?: 'default' | 'primary' | 'danger' | 'success';
  readonly disabled?: boolean;
}

const ITEM_CLOSE_DURATION_MS = 160;
const OPEN_STAGGER_MS = 35;
const CLOSE_STAGGER_MS = 22;
const MAX_STAGGER_STEPS = 6;

@Component({
  selector: 'app-speed-dial',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
  templateUrl: './speed-dial.component.html',
  host: {
    class: 'inline-block align-middle',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class SpeedDialComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly translationService = inject(TranslationService);

  private readonly actionsSignal = signal<readonly SpeedDialAction[]>([]);
  private readonly ariaLabelSignal = signal<string>('');
  public readonly isOpen = signal<boolean>(false);

  @Input() set actions(val: readonly SpeedDialAction[]) {
    this.actionsSignal.set(Array.isArray(val) ? val : []);
  }
  get actions(): readonly SpeedDialAction[] {
    return this.actionsSignal();
  }

  @Input() direction: 'up' | 'down' | 'left' | 'right' = 'up';
  @Input() position: 'inline' | 'fixed' = 'inline';
  @Input() icon = 'plus';
  @Input() openIcon = 'close';
  @Input() closeOnSelect = true;
  @Input() showBackdrop = false;
  @Input() disabled = false;

  @Input() set ariaLabel(val: string) {
    this.ariaLabelSignal.set(val || '');
  }
  get ariaLabel(): string {
    return this.ariaLabelSignal();
  }

  @Input() set open(val: boolean) {
    this.isOpen.set(Boolean(val));
  }
  get open(): boolean {
    return this.isOpen();
  }

  @Output() openChange = new EventEmitter<boolean>();
  @Output() actionClick = new EventEmitter<SpeedDialAction>();

  public readonly canMorphPlusToClose = computed(
    () => this.icon === 'plus' && this.openIcon === 'close'
  );

  public readonly resolvedAriaLabel = computed(() => {
    this.translationService.currentLang();
    return (
      this.ariaLabelSignal() ||
      this.translationService.t('cards.speed_dial.quick_actions_aria')
    );
  });

  public readonly menuHideDelayMs = computed(() => {
    const maxSteps = Math.min(Math.max(0, this.actionsSignal().length - 1), MAX_STAGGER_STEPS);
    return ITEM_CLOSE_DURATION_MS + maxSteps * CLOSE_STAGGER_MS;
  });

  public get wrapperClass(): string {
    const base =
      this.position === 'fixed'
        ? 'sd-root fixed bottom-5 right-5 z-[65] inline-flex'
        : 'sd-root relative inline-flex';
    return this.isOpen() ? `${base} is-open` : base;
  }

  public get listPositionClass(): string {
    switch (this.direction) {
      case 'down':
        return 'top-full left-1/2 -translate-x-1/2 mt-3.5 flex-col items-center';
      case 'left':
        return 'right-full top-1/2 -translate-y-1/2 mr-3.5 flex-row-reverse items-center';
      case 'right':
        return 'left-full top-1/2 -translate-y-1/2 ml-3.5 flex-row items-center';
      case 'up':
      default:
        return 'bottom-full left-1/2 -translate-x-1/2 mb-3.5 flex-col-reverse items-center';
    }
  }

  public get isHorizontal(): boolean {
    return this.direction === 'left' || this.direction === 'right';
  }

  public get offsetX(): string {
    if (this.direction === 'right') return '-16px';
    if (this.direction === 'left') return '16px';
    return '0px';
  }

  public get offsetY(): string {
    if (this.direction === 'down') return '-16px';
    if (this.direction === 'up') return '16px';
    return '0px';
  }

  public getOpenDelayMs(index: number): number {
    return Math.min(index, MAX_STAGGER_STEPS) * OPEN_STAGGER_MS;
  }

  public getCloseDelayMs(index: number): number {
    const count = this.actionsSignal().length;
    const reverseIndex = Math.max(0, count - 1 - index);
    return Math.min(reverseIndex, MAX_STAGGER_STEPS) * CLOSE_STAGGER_MS;
  }

  public getLabelClass(): string {
    return this.isHorizontal
      ? 'sd-label-h bottom-full left-1/2 mb-2.5'
      : 'sd-label-v right-full top-1/2 mr-3';
  }

  public getActionButtonClass(action: SpeedDialAction): string {
    switch (action.variant) {
      case 'primary':
        return 'bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] text-white border-transparent shadow-md shadow-[var(--color-primary)]/20';
      case 'danger':
        return 'bg-rose-500 hover:bg-rose-600 text-white border-transparent shadow-md shadow-rose-500/20';
      case 'success':
        return 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent shadow-md shadow-emerald-500/20';
      case 'default':
      default:
        return 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/90 text-slate-700 dark:text-slate-200 hover:text-[var(--color-primary)] dark:hover:text-[var(--color-secondary)] shadow-md shadow-slate-900/10 dark:shadow-black/35';
    }
  }

  public toggle(event?: Event): void {
    event?.stopPropagation();
    if (this.disabled) return;
    const next = !this.isOpen();
    this.isOpen.set(next);
    this.openChange.emit(next);
  }

  public close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.openChange.emit(false);
  }

  public onActionClick(action: SpeedDialAction, event: Event): void {
    event.stopPropagation();
    if (action.disabled) return;
    this.actionClick.emit(action);
    if (this.closeOnSelect) {
      this.close();
    }
  }

  public onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.close();
    }
  }

  public onEscape(event?: Event): void {
    if (!this.isOpen() || event?.defaultPrevented) return;
    if (
      typeof document !== 'undefined' &&
      document.querySelector('.z-\\[70\\][aria-modal="true"], .drawer-backdrop[aria-modal="true"]')
    ) {
      return;
    }
    event?.preventDefault();
    this.close();
  }
}
