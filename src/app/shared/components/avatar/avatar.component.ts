import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface AvatarItem {
  src?: string;
  name?: string;
  status?: 'online' | 'offline' | 'busy' | 'away';
}

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'square';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

const SINGLE_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-18 h-18 text-xl',
};

const COUNTER_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-xs',
  lg: 'w-14 h-14 text-sm',
  xl: 'w-18 h-18 text-base',
};

const SQUARE_RADIUS_CLASSES: Record<AvatarSize, string> = {
  xs: 'rounded-[8px]',
  sm: 'rounded-[10px]',
  md: 'rounded-[12px]',
  lg: 'rounded-[13px]',
  xl: 'rounded-[15px]',
};

const STATUS_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-2 h-2 ring-[1.5px]',
  sm: 'w-2.5 h-2.5 ring-2',
  md: 'w-3 h-3 ring-2',
  lg: 'w-3.5 h-3.5 ring-2',
  xl: 'w-4 h-4 ring-[2.5px]',
};

const STATUS_COLOR_CLASSES: Record<AvatarStatus, string> = {
  online: 'bg-emerald-500',
  offline: 'bg-slate-400',
  busy: 'bg-rose-500',
  away: 'bg-amber-500',
};

const STACK_OVERLAP_CLASSES: Record<AvatarShape, Record<AvatarSize, string>> = {
  circle: {
    xs: '-space-x-2',
    sm: '-space-x-2.5',
    md: '-space-x-3',
    lg: '-space-x-3.5',
    xl: '-space-x-4',
  },
  square: {
    xs: '-space-x-1.5',
    sm: '-space-x-2',
    md: '-space-x-2.5',
    lg: '-space-x-3',
    xl: '-space-x-3.5',
  },
};

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './avatar.component.html',
  styles: [`
    :host {
      display: inline-block;
    }
  `],
  host: { 'class': 'inline-block' },
})
export class AvatarComponent implements OnChanges {
  @Input() src: string = '';
  @Input() name: string = '';
  @Input() size: AvatarSize = 'md';
  @Input() shape: AvatarShape = 'circle';
  @Input() status?: AvatarStatus;
  @Input() avatars?: AvatarItem[];
  @Input() max: number = 4;
  @Input() showStatusInStack: boolean = false;

  readonly imageError = signal(false);
  readonly stackImageErrors = signal<ReadonlySet<number>>(new Set());

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) {
      this.imageError.set(false);
    }
    if (changes['avatars']) {
      this.stackImageErrors.set(new Set());
    }
  }

  get hasSingleImage(): boolean {
    return Boolean(this.src) && !this.imageError();
  }

  get initials(): string {
    return this.getInitialsFor(this.name);
  }

  get visibleAvatars(): AvatarItem[] {
    if (!this.avatars) return [];
    return this.avatars.slice(0, this.max);
  }

  get extraCount(): number {
    if (!this.avatars || this.avatars.length <= this.max) return 0;
    return this.avatars.length - this.max;
  }

  get shapeClass(): string {
    return this.shape === 'circle' ? 'rounded-full' : SQUARE_RADIUS_CLASSES[this.size];
  }

  get avatarSizeClass(): string {
    return SINGLE_SIZE_CLASSES[this.size];
  }

  get counterSizeClass(): string {
    return COUNTER_SIZE_CLASSES[this.size];
  }

  get statusDotClass(): string {
    if (!this.status) return '';
    return this.getStatusDotClass(this.status);
  }

  get stackOverlapClass(): string {
    return STACK_OVERLAP_CLASSES[this.shape][this.size];
  }

  getStatusDotClass(status: AvatarStatus): string {
    const position = this.shape === 'square' ? '-bottom-0.5 -right-0.5' : 'bottom-0 right-0';
    return `${position} ${STATUS_SIZE_CLASSES[this.size]} ${STATUS_COLOR_CLASSES[status]}`;
  }

  hasItemImage(item: AvatarItem, index: number): boolean {
    return Boolean(item.src) && !this.stackImageErrors().has(index);
  }

  onSingleImageError(): void {
    this.imageError.set(true);
  }

  onStackImageError(index: number): void {
    this.stackImageErrors.update((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }

  getInitialsFor(name?: string): string {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }
}
