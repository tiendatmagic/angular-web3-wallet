import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface BreadcrumbItem {
  label: string;
  url?: string;
  icon?: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule, IconComponent, TranslatePipe],
  templateUrl: './breadcrumb.component.html',
  host: { class: 'block min-w-0 max-w-full' },
})
export class BreadcrumbComponent {
  @Input() items: BreadcrumbItem[] = [];
  @Input() showHome: boolean = true;
  @Input() separatorIcon: string = 'chevron-right';

  onWheel(event: WheelEvent): void {
    const nav = event.currentTarget as HTMLElement | null;
    if (!nav || nav.scrollWidth <= nav.clientWidth) {
      return;
    }
    if (event.deltaY !== 0 && event.deltaX === 0) {
      const nextScrollLeft = nav.scrollLeft + event.deltaY;
      const maxScrollLeft = nav.scrollWidth - nav.clientWidth;
      const canScrollLeft = event.deltaY < 0 && nav.scrollLeft > 0;
      const canScrollRight = event.deltaY > 0 && nav.scrollLeft < maxScrollLeft;
      if (canScrollLeft || canScrollRight) {
        event.preventDefault();
        nav.scrollLeft = Math.max(0, Math.min(maxScrollLeft, nextScrollLeft));
      }
    }
  }
}

