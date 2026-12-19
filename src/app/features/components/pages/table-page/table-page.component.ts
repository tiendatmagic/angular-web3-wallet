import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, inject } from '@angular/core';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { TableColumn } from '@shared/components/table/table.component';
import { DEMO_TRANSACTIONS } from '@features/home/mock-transactions.data';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CustomSearchInputComponent } from '@shared/components/custom-search-input/custom-search-input.component';
import { CustomSelectComponent } from '@shared/components/custom-select/custom-select.component';
import { TableComponent, TableCellDirective } from '@shared/components/table/table.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-table-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    BadgeComponent,
    CardComponent,
    CustomSwitchComponent,
    CustomSearchInputComponent,
    CustomSelectComponent,
    TableComponent,
    TableCellDirective,
    PaginationComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './table-page.component.html'
})
export class TablePageComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);
  public readonly Math = Math;
  public readonly demoTransactions = DEMO_TRANSACTIONS;
  public demoTableSearchQuery = signal('');
  public demoTableStatusFilter = signal<'all' | 'success' | 'pending' | 'failed'>('all');
  public demoTableLoading = signal(false);
  public demoTableEmpty = signal(false);
  public demoTableCurrentPage = signal(1);
  public readonly demoTableItemsPerPage = 5;
  public demoTableSortKey = signal<string>('time');
  public demoTableSortDirection = signal<'asc' | 'desc' | ''>('desc');

  public readonly demoTableColumns = computed<TableColumn[]>(() => {
    this.translationService.currentLang();
    return [
      { key: 'txHash', label: this.translationService.t('cards.table.col_tx'), sortable: true },
      { key: 'method', label: this.translationService.t('cards.table.col_method'), sortable: true },
      { key: 'block', label: this.translationService.t('cards.table.col_block'), sortable: true, align: 'center' },
      { key: 'time', label: this.translationService.t('cards.table.col_time'), sortable: true },
      { key: 'from', label: this.translationService.t('cards.table.col_from'), sortable: false },
      { key: 'to', label: this.translationService.t('cards.table.col_to'), sortable: false },
      { key: 'value', label: this.translationService.t('cards.table.col_value'), sortable: true, align: 'right' },
      { key: 'status', label: this.translationService.t('cards.table.col_status'), sortable: true, align: 'center' }
    ];
  });

  public readonly tableStatusOptions = computed(() => {
    this.translationService.currentLang();
    return [
      { value: 'all', label: this.translationService.t('cards.table.status_all') },
      { value: 'success', label: this.translationService.t('cards.table.status_success') },
      { value: 'pending', label: this.translationService.t('cards.table.status_pending') },
      { value: 'failed', label: this.translationService.t('cards.table.status_failed') }
    ];
  });

  public readonly filteredTransactions = computed(() => {
    if (this.demoTableEmpty()) return [];
    const search = this.demoTableSearchQuery().toLowerCase().trim();
    const filter = this.demoTableStatusFilter();
    return this.demoTransactions.filter(tx => {
      const matchSearch = !search ||
        tx.txHash.toLowerCase().includes(search) ||
        tx.method.toLowerCase().includes(search) ||
        tx.from.toLowerCase().includes(search) ||
        tx.to.toLowerCase().includes(search);
      const matchFilter = filter === 'all' || tx.status === filter;
      return matchSearch && matchFilter;
    });
  });

  public readonly sortedTransactions = computed(() => {
    const list = [...this.filteredTransactions()];
    const key = this.demoTableSortKey();
    const dir = this.demoTableSortDirection();
    if (key && dir) {
      list.sort((a: any, b: any) => {
        const valA = a[key];
        const valB = b[key];
        if (valA === undefined || valA === null) return dir === 'asc' ? 1 : -1;
        if (valB === undefined || valB === null) return dir === 'asc' ? -1 : 1;
        if (typeof valA === 'number' && typeof valB === 'number') {
          return dir === 'asc' ? valA - valB : valB - valA;
        }
        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        return dir === 'asc'
          ? strA.localeCompare(strB, 'vi', { numeric: true })
          : strB.localeCompare(strA, 'vi', { numeric: true });
      });
    }
    return list;
  });

  public readonly paginatedTransactions = computed(() => {
    const list = this.sortedTransactions();
    const page = this.demoTableCurrentPage();
    const size = this.demoTableItemsPerPage;
    const startIndex = (page - 1) * size;
    return list.slice(startIndex, startIndex + size);
  });

  public readonly demoTableTotalPages = computed(() => Math.ceil(this.filteredTransactions().length / this.demoTableItemsPerPage) || 1);
  public readonly demoTableTotalItems = computed(() => this.filteredTransactions().length);

  public onSortChange(event: { key: string; direction: 'asc' | 'desc' | '' }): void {
    this.demoTableSortKey.set(event.key);
    this.demoTableSortDirection.set(event.direction);
    this.demoTableCurrentPage.set(1);
  }

  public onPageChange(page: number): void {
    this.demoTableCurrentPage.set(page);
  }

  public resetTableFilters(): void {
    this.demoTableSearchQuery.set('');
    this.demoTableStatusFilter.set('all');
    this.demoTableEmpty.set(false);
    this.demoTableLoading.set(false);
    this.demoTableCurrentPage.set(1);
  }
}
