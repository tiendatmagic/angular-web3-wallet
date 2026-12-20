import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimelineComponent, TimelineItem } from './timeline.component';

describe('TimelineComponent', () => {
  let component: TimelineComponent;
  let fixture: ComponentFixture<TimelineComponent>;

  const mockItems: TimelineItem[] = [
    {
      id: '1',
      title: 'Submitted',
      description: 'Broadcasted to mempool',
      time: '10:00',
      meta: '0xabc',
      icon: 'send',
      status: 'info',
    },
    {
      id: '2',
      title: 'Confirmed',
      badge: 'Done',
      badgeVariant: 'success',
      status: 'success',
      active: true,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimelineComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelineComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();
  });

  it('renders all timeline items with title, meta, and badge', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Submitted');
    expect(text).toContain('Broadcasted to mempool');
    expect(text).toContain('0xabc');
    expect(text).toContain('Confirmed');
    expect(text).toContain('Done');
  });

  it('renders pending item when pending is true', () => {
    fixture.componentRef.setInput('pending', true);
    fixture.componentRef.setInput('pendingText', 'Waiting...');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Waiting...');
  });

  it('renders dashed connector when lineStyle is dashed', () => {
    fixture.componentRef.setInput('lineStyle', 'dashed');
    fixture.detectChanges();

    const dashedLine = fixture.nativeElement.querySelector('.border-dashed');
    expect(dashedLine).toBeTruthy();
  });

  it('emits itemClick only when clickable is enabled', () => {
    let emitted: TimelineItem | undefined;
    component.itemClick.subscribe((item) => (emitted = item));

    const firstCard = fixture.nativeElement.querySelector('li div.rounded-xl') as HTMLElement;
    firstCard.click();
    expect(emitted).toBeUndefined();

    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();

    firstCard.click();
    expect(emitted?.id).toBe('1');
  });
});
