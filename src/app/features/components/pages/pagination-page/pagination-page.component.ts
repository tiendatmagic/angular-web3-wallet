import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-pagination-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    PaginationComponent,
    CustomSliderComponent,
    CustomSwitchComponent,
    BadgeComponent,
    TranslatePipe
  ],
  templateUrl: './pagination-page.component.html'
})
export class PaginationPageComponent {
  public readonly totalItems = signal<number>(128);
  public readonly itemsPerPage = signal<number>(10);
  public readonly currentPage = signal<number>(1);
  public readonly hideOnSinglePage = signal<boolean>(false);

  public readonly compactPage = signal<number>(2);

  public readonly totalPages = computed<number>(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.itemsPerPage()))
  );

  public readonly visibleRecordIndices = computed<number[]>(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage() + 1;
    const end = Math.min(this.currentPage() * this.itemsPerPage(), this.totalItems());
    const result: number[] = [];
    for (let i = start; i <= Math.min(end, start + 3); i++) {
      result.push(i);
    }
    return result;
  });

  public onTotalChange(nextTotal: number): void {
    this.totalItems.set(nextTotal);
    const maxPage = Math.max(1, Math.ceil(nextTotal / this.itemsPerPage()));
    if (this.currentPage() > maxPage) {
      this.currentPage.set(maxPage);
    }
  }

  public onPerPageChange(nextPerPage: number): void {
    this.itemsPerPage.set(nextPerPage);
    const maxPage = Math.max(1, Math.ceil(this.totalItems() / nextPerPage));
    if (this.currentPage() > maxPage) {
      this.currentPage.set(maxPage);
    }
  }
}
