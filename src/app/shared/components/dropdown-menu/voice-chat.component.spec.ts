import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VoiceChatComponent, VoiceParticipant } from './voice-chat.component';

describe('VoiceChatComponent', () => {
  let component: VoiceChatComponent;
  let fixture: ComponentFixture<VoiceChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoiceChatComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VoiceChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('toggles expanded state via click and keyboard Enter', () => {
    const card = fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
    expect(card).not.toBeNull();
    expect(component.isExpanded()).toBe(false);

    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.isExpanded()).toBe(true);

    const closeBtn = fixture.nativeElement.querySelector('button.btn-close-sm') as HTMLButtonElement;
    expect(closeBtn.getAttribute('aria-label')).toBeTruthy();
    closeBtn.click();
    fixture.detectChanges();
    expect(component.isExpanded()).toBe(false);
  });

  it('computes non-overlapping positions and grows height when participants exceed 7', () => {
    const many: VoiceParticipant[] = Array.from({ length: 10 }, (_, idx) => ({
      id: String(idx + 1),
      name: `User ${idx + 1}`,
      avatar: 'https://example.com/a.png',
    }));

    fixture.componentRef.setInput('participants', many);
    component.currentWidth.set(360);
    component.isExpanded.set(true);
    fixture.detectChanges();

    const positions = component.avatarPositions();
    expect(positions.length).toBe(10);

    const coords = new Set(positions.map((p) => `${p.x},${p.y}`));
    expect(coords.size).toBe(10);
    expect(component.expandedHeight()).toBeGreaterThan(355);
  });
});
