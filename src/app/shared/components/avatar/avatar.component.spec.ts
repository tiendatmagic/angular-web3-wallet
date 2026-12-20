import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarComponent, AvatarItem } from './avatar.component';
import { describe, it, expect, beforeEach } from 'vitest';

describe('AvatarComponent', () => {
  let component: AvatarComponent;
  let fixture: ComponentFixture<AvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AvatarComponent);
    component = fixture.componentInstance;
  });

  it('should create single avatar with default initials and transition classes', () => {
    component.name = 'Satoshi Nakamoto';
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.initials).toBe('SN');

    const triggerEl = fixture.nativeElement.querySelector('div.cursor-pointer');
    expect(triggerEl).toBeTruthy();
    expect(triggerEl.classList.contains('group/avatar')).toBe(true);

    const motionEl = fixture.nativeElement.querySelector('.transform-gpu');
    expect(motionEl).toBeTruthy();
    expect(motionEl.classList.contains('transition-[transform,translate,scale]')).toBe(true);
    expect(motionEl.classList.contains('group-hover/avatar:scale-110')).toBe(true);
    expect(motionEl.classList.contains('group-hover/avatar:-translate-y-1.5')).toBe(true);
    expect(fixture.nativeElement.innerHTML).not.toContain('shadow-primary');
    expect(fixture.nativeElement.innerHTML).not.toContain('shadow-xl');
  });

  it('should render image and status dot when provided', () => {
    component.name = 'Elena Rostova';
    component.src = 'https://example.com/avatar.jpg';
    component.status = 'online';
    fixture.detectChanges();

    const imgEl = fixture.nativeElement.querySelector('img');
    expect(imgEl).toBeTruthy();
    expect(imgEl.getAttribute('src')).toBe('https://example.com/avatar.jpg');

    const statusDot = fixture.nativeElement.querySelector('span.bg-emerald-500');
    expect(statusDot).toBeTruthy();
    expect(statusDot.classList.contains('bottom-0')).toBe(true);
    expect(statusDot.classList.contains('right-0')).toBe(true);
  });

  it('should position status dot on outer corner and scale radius for square avatars', () => {
    component.name = 'Marcus Vance';
    component.shape = 'square';
    component.size = 'xl';
    component.status = 'online';
    fixture.detectChanges();

    expect(component.shapeClass).toBe('rounded-[15px]');
    const statusDot = fixture.nativeElement.querySelector('span.bg-emerald-500');
    expect(statusDot).toBeTruthy();
    expect(statusDot.classList.contains('-bottom-0.5')).toBe(true);
    expect(statusDot.classList.contains('-right-0.5')).toBe(true);
  });

  it('should fallback to initials when single or stack image fails to load', () => {
    fixture.componentRef.setInput('name', 'Elena Rostova');
    fixture.componentRef.setInput('src', 'https://example.com/broken.jpg');
    fixture.detectChanges();

    component.onSingleImageError();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('ER');

    fixture.componentRef.setInput('src', 'https://example.com/fixed.jpg');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')).toBeTruthy();

    fixture.componentRef.setInput('avatars', [
      { name: 'Alice Smith', src: 'https://example.com/broken-stack.jpg' }
    ]);
    fixture.detectChanges();
    component.onStackImageError(0);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('AS');
  });

  it('should render avatar group stack with opaque +N counter and hide colliding dots by default', () => {
    const mockList: AvatarItem[] = [
      { name: 'User 1', status: 'online' },
      { name: 'User 2', status: 'offline' },
      { name: 'User 3', status: 'busy' },
      { name: 'User 4', status: 'away' },
      { name: 'User 5', status: 'online' },
      { name: 'User 6', status: 'online' }
    ];

    component.avatars = mockList;
    component.max = 4;
    fixture.detectChanges();

    expect(component.visibleAvatars.length).toBe(4);
    expect(component.extraCount).toBe(2);
    expect(fixture.nativeElement.querySelector('span.bg-emerald-500')).toBeNull();

    const counterBadge = fixture.nativeElement.querySelector('.group\\/stack-counter');
    expect(counterBadge).toBeTruthy();
    expect(counterBadge.textContent.trim()).toBe('+2');
    expect(counterBadge.classList.contains('cursor-pointer')).toBe(true);
    expect(counterBadge.classList.contains('select-none')).toBe(true);

    const counterMotion = counterBadge.querySelector('.transform-gpu');
    expect(counterMotion).toBeTruthy();
    expect(counterMotion.classList.contains('transition-[transform,translate,scale,background-color]')).toBe(true);
    expect(counterMotion.classList.contains('group-hover/stack-counter:-translate-y-2')).toBe(true);
    expect(counterMotion.classList.contains('group-hover/stack-counter:scale-110')).toBe(true);
    expect(counterMotion.classList.contains('bg-slate-100')).toBe(true);
    expect(counterMotion.classList.contains('dark:bg-slate-800')).toBe(true);
    expect(counterMotion.classList.contains('bg-primary/10')).toBe(false);
    expect(counterMotion.classList.contains('border')).toBe(false);
    expect(fixture.nativeElement.innerHTML).not.toContain('shadow-primary');
    expect(fixture.nativeElement.innerHTML).not.toContain('shadow-xl');
  });

  it('should render stack status dots when showStatusInStack is true', () => {
    fixture.componentRef.setInput('avatars', [
      { name: 'User 1', status: 'online' },
      { name: 'User 2', status: 'busy' }
    ]);
    fixture.componentRef.setInput('showStatusInStack', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('span.bg-emerald-500')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('span.bg-rose-500')).toBeTruthy();
  });

  it('should not render +N counter when total avatars is less than or equal to max', () => {
    const mockList: AvatarItem[] = [
      { name: 'User 1' },
      { name: 'User 2' }
    ];

    component.avatars = mockList;
    component.max = 4;
    fixture.detectChanges();

    expect(component.visibleAvatars.length).toBe(2);
    expect(component.extraCount).toBe(0);

    const counterBadge = fixture.nativeElement.querySelector('.group\\/stack-counter');
    expect(counterBadge).toBeNull();
  });

  it('should generate accurate initials for single, double, multi-word, and spaced names', () => {
    expect(component.getInitialsFor('Satoshi Nakamoto')).toBe('SN');
    expect(component.getInitialsFor('Nguyễn Tiến Đạt')).toBe('NĐ');
    expect(component.getInitialsFor('  John   Doe  ')).toBe('JD');
    expect(component.getInitialsFor('Vitalik')).toBe('VI');
    expect(component.getInitialsFor('   ')).toBe('?');
    expect(component.getInitialsFor('')).toBe('?');
    expect(component.getInitialsFor(undefined)).toBe('?');
  });
});
