import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CustomCheckboxComponent } from '@shared/components/custom-checkbox/custom-checkbox.component';
import { ButtonComponent } from '@shared/components/button/button.component';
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
    CustomCheckboxComponent,
    ButtonComponent,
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

  public readonly tableTotalItems = signal<number>(64);
  public readonly tableItemsPerPage = signal<number>(20);
  public readonly tableCurrentPage = signal<number>(1);
  public readonly tableSelectedIds = signal<number[]>([2]);

  public readonly tableTotalPages = computed<number>(() =>
    Math.max(1, Math.ceil(this.tableTotalItems() / this.tableItemsPerPage()))
  );

  public readonly tableVisibleRows = computed<number[]>(() => {
    const start = (this.tableCurrentPage() - 1) * this.tableItemsPerPage() + 1;
    const end = Math.min(this.tableCurrentPage() * this.tableItemsPerPage(), this.tableTotalItems());
    const result: number[] = [];
    for (let i = start; i <= Math.min(end, start + 3); i++) {
      result.push(i);
    }
    return result;
  });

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

  public isTableRowSelected(id: number): boolean {
    return this.tableSelectedIds().includes(id);
  }

  public toggleTableRow(id: number, checked: boolean): void {
    this.tableSelectedIds.update((prev) => {
      if (checked) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  }

  public selectAllVisibleTableRows(): void {
    this.tableSelectedIds.set([...this.tableVisibleRows()]);
  }

  public clearTableSelection(): void {
    this.tableSelectedIds.set([]);
  }

  public onTablePerPageChange(nextPerPage: number): void {
    this.tableItemsPerPage.set(nextPerPage);
  }
}
