import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  computed,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import {
  DropdownMenuComponent,
  DropdownMenuItem,
} from '../dropdown-menu/dropdown-menu.component';
import { TranslationService } from '@core/services/translation.service';

@Component({
  selector: 'app-split-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, DropdownMenuComponent],
  templateUrl: './split-button.component.html',
  host: {
    class: 'inline-block align-middle',
  },
})
export class SplitButtonComponent {
  private readonly translationService = inject(TranslationService);

  @Input() label = '';
  @Input() icon = '';
  @Input() variant: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() items: DropdownMenuItem[] = [];
  @Input() disabled = false;
  @Input() loading = false;
  @Input() placement:
    | 'bottom-left'
    | 'bottom-right'
    | 'top-left'
    | 'top-right'
    | 'bottom-center'
    | 'top-center' = 'bottom-right';
  @Input() menuWidth = 'w-64';

  @Output() actionClick = new EventEmitter<MouseEvent>();
  @Output() itemClick = new EventEmitter<DropdownMenuItem>();

  public readonly isMenuOpen = signal<boolean>(false);

  public readonly moreActionsAria = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.button_group.more_actions_aria');
  });

  public get iconSizeClass(): string {
    switch (this.size) {
      case 'sm':
        return 'w-3.5 h-3.5';
      case 'lg':
        return 'w-5 h-5';
      case 'md':
      default:
        return 'w-4 h-4';
    }
  }

  public get containerClasses(): string {
    const disabledCls = this.disabled ? ' opacity-50 pointer-events-none' : '';
    const base = `split-btn-group select-none${disabledCls}`;
    switch (this.variant) {
      case 'primary':
        return `${base} bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white shadow-sm shadow-[var(--color-primary)]/20`;
      case 'danger':
        return `${base} bg-rose-500 text-white shadow-sm shadow-rose-500/20`;
      case 'success':
        return `${base} bg-emerald-500 text-white shadow-sm shadow-emerald-500/20`;
      case 'secondary':
        return `${base} bg-primary/[0.08] border border-primary/[0.20] text-primary dark:bg-primary/[0.15] dark:border-primary/[0.35] shadow-xs`;
      case 'outline':
      default:
        return `${base} bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 shadow-xs`;
    }
  }

  public get dividerClasses(): string {
    switch (this.variant) {
      case 'primary':
      case 'danger':
      case 'success':
        return 'w-px self-stretch my-2 shrink-0 bg-white/30';
      case 'secondary':
        return 'w-px self-stretch my-2 shrink-0 bg-primary/25 dark:bg-primary/40';
      case 'outline':
      default:
        return 'w-px self-stretch my-2 shrink-0 bg-slate-200 dark:bg-slate-700';
    }
  }

  public get hoverSurfaceClass(): string {
    switch (this.variant) {
      case 'primary':
      case 'danger':
      case 'success':
        return 'hover:bg-white/12 active:bg-black/10';
      case 'secondary':
        return 'hover:bg-primary/[0.15] dark:hover:bg-primary/[0.22] active:bg-primary/[0.20] dark:active:bg-primary/[0.28]';
      case 'outline':
      default:
        return 'hover:bg-slate-50 dark:hover:bg-slate-800/80 active:bg-slate-100 dark:active:bg-slate-800';
    }
  }

  public get segmentHeightPaddingClass(): string {
    switch (this.size) {
      case 'sm':
        return 'h-8 px-3 text-xs gap-1.5';
      case 'lg':
        return 'h-12 px-5 text-sm gap-2';
      case 'md':
      default:
        return 'h-10 px-4 text-sm gap-1.5';
    }
  }

  public get togglePaddingClass(): string {
    switch (this.size) {
      case 'sm':
        return 'h-8 px-2';
      case 'lg':
        return 'h-12 px-3';
      case 'md':
      default:
        return 'h-10 px-2.5';
    }
  }

  public get focusRingClass(): string {
    switch (this.variant) {
      case 'primary':
      case 'danger':
      case 'success':
        return 'focus-visible:ring-white/45';
      case 'secondary':
      case 'outline':
      default:
        return 'focus-visible:ring-[var(--color-primary)]/35';
    }
  }

  public get primaryButtonClass(): string {
    return `inline-flex items-center justify-center font-bold whitespace-nowrap rounded-l-[11px] cursor-pointer select-none transition-[background-color,opacity] duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset ${this.focusRingClass} ${this.segmentHeightPaddingClass} ${this.hoverSurfaceClass}`;
  }

  public get toggleButtonClass(): string {
    return `inline-flex items-center justify-center rounded-r-[11px] cursor-pointer select-none transition-[background-color,opacity] duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset ${this.focusRingClass} self-stretch ${this.togglePaddingClass} ${this.hoverSurfaceClass}`;
  }

  public onPrimaryClick(event: MouseEvent): void {
    if (this.disabled || this.loading) return;
    this.actionClick.emit(event);
  }
}
