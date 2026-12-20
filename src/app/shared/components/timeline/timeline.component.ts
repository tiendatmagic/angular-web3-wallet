import {
  Component,
  Directive,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  TemplateRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';

export type TimelineStatus = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type TimelineMode = 'left' | 'alternate' | 'right';
export type TimelineBadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'ultra';

export interface TimelineItem {
  id?: string | number;
  title: string;
  description?: string;
  time?: string;
  icon?: string;
  status?: TimelineStatus;
  meta?: string;
  badge?: string;
  badgeVariant?: TimelineBadgeVariant;
  active?: boolean;
}

@Directive({
  selector: '[appTimelineItem]',
  standalone: true,
})
export class TimelineItemDirective {}

@Component({
  selector: 'app-timeline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, BadgeComponent],
  templateUrl: './timeline.component.html',
  host: {
    class: 'block w-full',
  },
})
export class TimelineComponent {
  @Input() items: TimelineItem[] = [];
  @Input() mode: TimelineMode = 'left';
  @Input() pending = false;
  @Input() pendingText = '';
  @Input() lineStyle: 'solid' | 'dashed' = 'solid';
  @Input() size: 'sm' | 'md' = 'md';
  @Input() clickable = false;

  @Output() itemClick = new EventEmitter<TimelineItem>();

  @ContentChild(TimelineItemDirective, { read: TemplateRef })
  customItemTemplate?: TemplateRef<{ $implicit: TimelineItem; index: number }>;

  public onItemClick(item: TimelineItem): void {
    if (this.clickable) {
      this.itemClick.emit(item);
    }
  }

  public getNodeClass(item: TimelineItem): string {
    const status = item.status || 'default';
    switch (status) {
      case 'primary':
        return 'bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] text-white shadow-sm shadow-[var(--color-primary)]/25';
      case 'success':
        return 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/25';
      case 'warning':
        return 'bg-amber-500 text-white shadow-sm shadow-amber-500/25';
      case 'danger':
        return 'bg-rose-500 text-white shadow-sm shadow-rose-500/25';
      case 'info':
        return 'bg-sky-500 text-white shadow-sm shadow-sky-500/25';
      case 'default':
      default:
        return 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300/70 dark:border-slate-700/70';
    }
  }

  public getPulseClass(item: TimelineItem): string {
    switch (item.status) {
      case 'success':
        return 'bg-emerald-500/35';
      case 'warning':
        return 'bg-amber-500/35';
      case 'danger':
        return 'bg-rose-500/35';
      case 'info':
        return 'bg-sky-500/35';
      case 'primary':
      default:
        return 'bg-[var(--color-primary)]/35';
    }
  }

  public getDotColorClass(item: TimelineItem): string {
    switch (item.status) {
      case 'primary':
        return 'bg-[var(--color-primary)]';
      case 'success':
        return 'bg-emerald-500';
      case 'warning':
        return 'bg-amber-500';
      case 'danger':
        return 'bg-rose-500';
      case 'info':
        return 'bg-sky-500';
      case 'default':
      default:
        return 'bg-slate-400 dark:bg-slate-500';
    }
  }

  public getConnectorClass(): string {
    return this.lineStyle === 'dashed'
      ? 'border-l-2 border-dashed border-slate-200 dark:border-slate-800 bg-transparent'
      : 'w-0.5 bg-slate-200 dark:bg-slate-800';
  }

  public get nodeSizeClass(): string {
    return this.size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  }

  public get iconSizeClass(): string {
    return this.size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  }

  public get dotWrapperSizeClass(): string {
    return this.size === 'sm' ? 'w-7' : 'w-9';
  }

  public get hasIcon(): (item: TimelineItem) => boolean {
    return (item: TimelineItem) => Boolean(item.icon);
  }
}
