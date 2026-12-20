import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  let component: PaginationComponent;
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
    component.currentPage = 1;
    component.totalPages = 10;
    component.totalItems = 95;
    component.itemsPerPage = 10;
    component.ngOnChanges({
      currentPage: new SimpleChange(1, 1, true),
      totalPages: new SimpleChange(1, 10, true),
    });
    fixture.detectChanges();
  });

  it('builds ellipsis pagesArray and computes start/end indices accurately', () => {
    expect(component.pagesArray).toEqual([1, 2, '...', 10]);
    expect(component.getStartIndex()).toBe(1);
    expect(component.getEndIndex()).toBe(10);

    component.currentPage = 10;
    component.ngOnChanges({
      currentPage: new SimpleChange(1, 10, false),
    });
    expect(component.pagesArray).toEqual([1, '...', 9, 10]);
    expect(component.getStartIndex()).toBe(91);
    expect(component.getEndIndex()).toBe(95);
  });

  it('renders aria-current on active page and aria-labels on prev/next buttons', () => {
    const activeBtn = fixture.nativeElement.querySelector('button[aria-current="page"]') as HTMLButtonElement;
    expect(activeBtn?.textContent?.trim()).toBe('1');

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    const prevBtn = buttons[0];
    const nextBtn = buttons[buttons.length - 1];
    expect(prevBtn.getAttribute('aria-label')).toBeTruthy();
    expect(nextBtn.getAttribute('aria-label')).toBeTruthy();

    const emitted: number[] = [];
    component.pageChange.subscribe((p) => emitted.push(p));
    nextBtn.click();
    expect(emitted).toEqual([2]);
  });

  it('renders table variant on single page by default and displays selectedCount', () => {
    fixture.componentRef.setInput('variant', 'table');
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('totalPages', 1);
    fixture.componentRef.setInput('totalItems', 20);
    fixture.componentRef.setInput('itemsPerPage', 20);
    fixture.componentRef.setInput('selectedCount', 3);
    fixture.detectChanges();

    expect(component.isVisible).toBe(true);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('3');
    expect(text).toContain('1–20');
    expect(text).toContain('20');
    expect(fixture.nativeElement.querySelector('app-custom-select')).toBeTruthy();
  });

  it('merges custom itemsPerPage into sorted options and resets to page 1 on size change', () => {
    fixture.componentRef.setInput('variant', 'table');
    fixture.componentRef.setInput('currentPage', 3);
    fixture.componentRef.setInput('totalPages', 10);
    fixture.componentRef.setInput('totalItems', 150);
    fixture.componentRef.setInput('itemsPerPage', 15);
    fixture.componentRef.setInput('itemsPerPageOptions', [10, 20, 50]);
    fixture.detectChanges();

    expect(component.resolvedPerPageOptions).toEqual([10, 15, 20, 50]);

    const sizeEvents: number[] = [];
    const pageEvents: number[] = [];
    component.itemsPerPageChange.subscribe((s) => sizeEvents.push(s));
    component.pageChange.subscribe((p) => pageEvents.push(p));

    component.onItemsPerPageSelect(50);
    expect(sizeEvents).toEqual([50]);
    expect(pageEvents).toEqual([1]);

    component.onItemsPerPageSelect(15);
    expect(sizeEvents).toEqual([50]);
  });

  it('hides rows-per-page select when itemsPerPageOptions is empty', () => {
    fixture.componentRef.setInput('variant', 'table');
    fixture.componentRef.setInput('itemsPerPageOptions', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-custom-select')).toBeNull();
  });
});
