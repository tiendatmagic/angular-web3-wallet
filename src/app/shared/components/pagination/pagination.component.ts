import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { RippleDirective } from '@shared/components/ripple/ripple.directive';
import { CustomSelectComponent } from '@shared/components/custom-select/custom-select.component';

export type PaginationVariant = 'default' | 'table';

@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    IconComponent,
    TranslatePipe,
    RippleDirective,
    CustomSelectComponent
  ],
  templateUrl: './pagination.component.html',
  host: { 'class': 'block w-full' },
})
export class PaginationComponent implements OnChanges {
  @Input() variant: PaginationVariant = 'default';
  @Input() currentPage: number = 1;
  @Input() totalPages: number = 1;
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 10;
  @Input() itemsPerPageOptions: number[] = [10, 20, 50, 100];
  @Input() selectedCount: number = 0;
  @Input() itemName: string = '';
  @Input() hideOnSinglePage?: boolean;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();

  public pagesArray: (number | string)[] = [];
  public resolvedPerPageOptions: number[] = [10, 20, 50, 100];

  public get isVisible(): boolean {
    const shouldHideSingle = this.hideOnSinglePage ?? this.variant === 'default';
    return !shouldHideSingle || this.totalPages > 1;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['variant'] ||
      changes['currentPage'] ||
      changes['totalPages']
    ) {
      if (this.variant === 'default') {
        this.generatePagesArray();
      }
    }

    if (changes['itemsPerPageOptions'] || changes['itemsPerPage']) {
      this.syncPerPageOptions();
    }
  }

  public getStartIndex(): number {
    if (this.totalItems === 0) return 0;
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  public getEndIndex(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
  }

  public toNumber(val: any): number {
    return Number(val);
  }

  public goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }

  public onItemsPerPageSelect(nextSize: number | string): void {
    const parsedSize = Number(nextSize);
    if (!Number.isFinite(parsedSize) || parsedSize <= 0 || parsedSize === this.itemsPerPage) {
      return;
    }
    this.itemsPerPageChange.emit(parsedSize);
    if (this.currentPage !== 1) {
      this.pageChange.emit(1);
    }
  }

  private syncPerPageOptions(): void {
    const baseOptions = Array.isArray(this.itemsPerPageOptions) ? this.itemsPerPageOptions : [];
    if (baseOptions.length === 0) {
      this.resolvedPerPageOptions = [];
      return;
    }
    const merged = new Set<number>(
      baseOptions.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
    );
    if (Number.isFinite(this.itemsPerPage) && this.itemsPerPage > 0) {
      merged.add(this.itemsPerPage);
    }
    this.resolvedPerPageOptions = Array.from(merged).sort((a, b) => a - b);
  }

  private generatePagesArray(): void {
    const pages: (number | string)[] = [];
    const current = this.currentPage;
    const total = this.totalPages;

    if (total <= 5) {
      this.pagesArray = Array.from({ length: total }, (_, i) => i + 1);
      return;
    }

    pages.push(1);

    if (current > 3) {
      pages.push('...');
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (current < total - 2) {
      pages.push('...');
    }

    pages.push(total);
    this.pagesArray = pages;
  }
}
