import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableColumn, TableComponent } from './table.component';

interface DemoRow {
  id: number;
  name: string;
  amount: number;
}

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  const columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, align: 'right' },
  ];

  const rows: DemoRow[] = [
    { id: 1, name: 'Beta', amount: 20 },
    { id: 2, name: 'Alpha', amount: 5 },
    { id: 3, name: 'Gamma', amount: 100 },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
  });

  it('renders rows and includes group class on headers for hover sort icons', () => {
    const headers = fixture.nativeElement.querySelectorAll('thead th') as NodeListOf<HTMLElement>;
    expect(headers.length).toBe(2);
    expect(headers[0].classList.contains('group')).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
  });

  it('cycles local sort asc -> desc -> reset on sortable header click', () => {
    const events: { key: string; direction: 'asc' | 'desc' | '' }[] = [];
    component.sortChange.subscribe((e) => events.push(e));

    component.onHeaderClick(columns[1]);
    expect(component.processedData().map((r) => r.amount)).toEqual([5, 20, 100]);

    component.onHeaderClick(columns[1]);
    expect(component.processedData().map((r) => r.amount)).toEqual([100, 20, 5]);

    component.onHeaderClick(columns[1]);
    expect(component.processedData().map((r) => r.amount)).toEqual([20, 5, 100]);
    expect(events).toEqual([
      { key: 'amount', direction: 'asc' },
      { key: 'amount', direction: 'desc' },
      { key: '', direction: '' },
    ]);
  });

  it('shows skeleton loader when loading and empty state when data is empty', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-skeleton-loader')).not.toBeNull();

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-empty-state')).not.toBeNull();
  });
});
