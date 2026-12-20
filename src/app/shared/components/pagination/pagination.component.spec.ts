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
});
