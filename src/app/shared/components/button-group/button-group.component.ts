import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export interface ButtonGroupOption<T = string | number> {
  readonly value: T;
  readonly label?: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
}

@Component({
  selector: 'app-button-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
  templateUrl: './button-group.component.html',
  host: {
    class: 'inline-block max-w-full align-middle',
    '[class.w-full]': 'fullWidth',
  },
})
export class ButtonGroupComponent<T = string | number> {
  @Input() options: readonly ButtonGroupOption<T>[] | null = null;
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
  @Input() attached = true;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() variant: 'outline' | 'secondary' | 'primary' = 'outline';
  @Input() multiple = false;
  @Input() fullWidth = false;
  @Input() disabled = false;

  private readonly valueSignal = signal<T | T[] | null>(null);

  @Input() set value(val: T | T[] | null | undefined) {
    this.valueSignal.set(val ?? null);
  }
  get value(): T | T[] | null {
    return this.valueSignal();
  }

  @Output() valueChange = new EventEmitter<T | T[]>();

  public get containerClasses(): string {
    const classes: string[] = [];
    if (this.fullWidth) classes.push('flex w-full');

    if (this.attached) {
      classes.push(
        this.orientation === 'vertical' ? 'btn-group-attached-v' : 'btn-group-attached-h'
      );
    } else {
      classes.push(
        'inline-flex flex-wrap gap-2',
        this.orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row items-center'
      );
    }

    return classes.join(' ');
  }

  public get sizeClass(): string {
    return `btn-${this.size}`;
  }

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

  public isSelected(optionValue: T): boolean {
    const current = this.valueSignal();
    if (Array.isArray(current)) {
      return current.includes(optionValue);
    }
    return current === optionValue;
  }

  public getOptionClasses(opt: ButtonGroupOption<T>): string {
    const active = this.isSelected(opt.value);
    const weightCls = active || this.size === 'lg' ? 'font-extrabold' : 'font-bold';
    const base = `inline-flex items-center justify-center ${weightCls} whitespace-nowrap cursor-pointer select-none transition-[transform,scale,background-color,opacity] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${this.sizeClass}`;
    const widthCls = this.fullWidth ? ' flex-1' : '';

    if (active) {
      switch (this.variant) {
        case 'primary':
          return `${base}${widthCls} bg-[var(--color-primary)] text-white border border-[var(--color-primary)] z-10 relative`;
        case 'secondary':
          return `${base}${widthCls} bg-[var(--color-primary)]/10 dark:bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/35 text-[var(--color-primary)] dark:text-[var(--color-secondary)] z-10 relative`;
        case 'outline':
        default:
          return `${base}${widthCls} bg-slate-100 dark:bg-slate-800 border border-slate-300/90 dark:border-slate-600 text-slate-900 dark:text-white z-10 relative`;
      }
    }

    return `${base}${widthCls} bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white`;
  }

  public onSelect(opt: ButtonGroupOption<T>): void {
    if (this.disabled || opt.disabled) return;

    if (this.multiple) {
      const current = Array.isArray(this.valueSignal()) ? [...(this.valueSignal() as T[])] : [];
      const idx = current.indexOf(opt.value);
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(opt.value);
      }
      this.valueSignal.set(current);
      this.valueChange.emit(current);
      return;
    }

    this.valueSignal.set(opt.value);
    this.valueChange.emit(opt.value);
  }
}
