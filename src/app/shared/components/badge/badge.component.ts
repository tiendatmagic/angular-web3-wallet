import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-badge, [app-badge]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './badge.component.html',
  host: {
    '[class]': 'hostClasses',
    '[class.animate-pulse]': 'pulse',
    '[class.cursor-pointer]': 'interactive',
    '[class.hover:opacity-85]': 'interactive',
    '[class.active:scale-95]': 'interactive',
    '[class.transition-[transform,scale,background-color,box-shadow,opacity]]': 'interactive',
    '[class.duration-200]': 'interactive',
  },
})
export class BadgeComponent {
  @Input() variant:
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'neutral'
    | 'ultra' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() rounded: 'sm' | 'md' | 'lg' | 'xl' | 'full' = 'md';
  @Input() pulse = false;
  @Input() interactive = false;

  get hostClasses(): string {
    const classes: string[] = ['inline-flex', 'items-center', 'justify-center', 'font-medium', 'leading-none', 'select-none'];

    switch (this.variant) {
      case 'primary':
        classes.push(
          'bg-[var(--color-primary)]/10 dark:bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/20 dark:border-[var(--color-primary)]/30',
        );
        break;
      case 'secondary':
        classes.push(
          'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-900/8 dark:border-white/8',
        );
        break;
      case 'success':
        classes.push(
          'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/25',
        );
        break;
      case 'warning':
        classes.push(
          'bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20 dark:border-amber-500/25',
        );
        break;
      case 'danger':
        classes.push(
          'bg-rose-500/10 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/20 dark:border-rose-500/25',
        );
        break;
      case 'info':
        classes.push(
          'bg-[var(--color-primary)]/10 dark:bg-[var(--color-primary)]/15 text-[var(--color-primary)] border border-[var(--color-primary)]/20 dark:border-[var(--color-primary)]/25',
        );
        break;
      case 'neutral':
        classes.push(
          'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-900/8 dark:border-white/8',
        );
        break;
      case 'ultra':
        classes.push(
          'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-transparent',
        );
        break;
    }

    switch (this.size) {
      case 'sm':
        classes.push('text-[11px] px-1.5 py-0.5');
        break;
      case 'md':
        classes.push('text-xs px-2 py-0.5');
        break;
      case 'lg':
        classes.push('text-[13px] px-2.5 py-1');
        break;
    }

    switch (this.rounded) {
      case 'sm':
        classes.push('rounded-sm');
        break;
      case 'md':
        classes.push('rounded-md');
        break;
      case 'lg':
        classes.push('rounded-lg');
        break;
      case 'xl':
        classes.push('rounded-xl');
        break;
      case 'full':
        classes.push('rounded-full');
        break;
    }

    return classes.join(' ');
  }
}
