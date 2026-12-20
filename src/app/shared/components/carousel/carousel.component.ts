import {
  Component,
  Input,
  Output,
  EventEmitter,
  DestroyRef,
  inject,
  signal,
  computed,
  effect,
  untracked,
  ChangeDetectionStrategy,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonComponent } from '../button/button.component';
import { TranslationService } from '@core/services/translation.service';

export interface CarouselSlide {
  readonly id?: string | number;
  readonly title: string;
  readonly subtitle?: string;
  readonly badge?: string;
  readonly image?: string;
  readonly gradient?: string;
  readonly actionLabel?: string;
}

@Component({
  selector: 'app-carousel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, BadgeComponent, ButtonComponent],
  templateUrl: './carousel.component.html',
  host: {
    class: 'block w-full',
  },
})
export class CarouselComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly translationService = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly slidesSignal = signal<readonly CarouselSlide[]>([]);
  private readonly activeIndexSignal = signal<number>(0);
  private readonly autoplaySignal = signal<boolean>(false);
  private readonly intervalMsSignal = signal<number>(4500);
  private readonly isHoveredSignal = signal<boolean>(false);

  @Input() loop = true;
  @Input() showArrows = true;
  @Input() showDots = true;
  @Input() pauseOnHover = true;
  @Input() heightClass = 'min-h-[250px] sm:h-64';

  @Input() set slides(val: readonly CarouselSlide[] | null | undefined) {
    this.slidesSignal.set(Array.isArray(val) ? val : []);
    this.clampIndex();
  }
  get slides(): readonly CarouselSlide[] {
    return this.slidesSignal();
  }

  @Input() set activeIndex(val: number) {
    this.activeIndexSignal.set(Number(val) || 0);
    this.clampIndex();
  }
  get activeIndex(): number {
    return this.activeIndexSignal();
  }

  @Input() set autoplay(val: boolean) {
    this.autoplaySignal.set(Boolean(val));
  }
  get autoplay(): boolean {
    return this.autoplaySignal();
  }

  @Input() set intervalMs(val: number) {
    this.intervalMsSignal.set(Math.max(1500, Number(val) || 4500));
  }
  get intervalMs(): number {
    return this.intervalMsSignal();
  }

  @Output() activeIndexChange = new EventEmitter<number>();
  @Output() slideAction = new EventEmitter<CarouselSlide>();

  public readonly totalSlides = computed(() => this.slidesSignal().length);
  public readonly trackTransform = computed(
    () => `translateX(-${this.activeIndexSignal() * 100}%)`
  );
  public readonly canPrev = computed(() => this.loop || this.activeIndexSignal() > 0);
  public readonly canNext = computed(
    () => this.loop || this.activeIndexSignal() < this.totalSlides() - 1
  );
  public readonly labels = computed(() => {
    this.translationService.currentLang();
    return {
      prevAria: this.translationService.t('cards.carousel.prev_aria'),
      nextAria: this.translationService.t('cards.carousel.next_aria'),
      gotoSlideAria: this.translationService.t('cards.carousel.goto_slide_aria'),
    };
  });

  private autoplayTimer: ReturnType<typeof setInterval> | null = null;
  private dragStartX: number | null = null;

  constructor() {
    effect(() => {
      const enabled = this.autoplaySignal();
      const interval = this.intervalMsSignal();
      const paused = this.pauseOnHover && this.isHoveredSignal();
      const count = this.totalSlides();

      untracked(() => {
        this.stopAutoplay();
        if (this.isBrowser && enabled && !paused && count > 1) {
          this.autoplayTimer = setInterval(() => {
            this.next();
          }, interval);
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      this.stopAutoplay();
    });
  }

  public prev(): void {
    const count = this.totalSlides();
    if (count <= 1) return;
    if (this.activeIndexSignal() === 0) {
      if (this.loop) this.goTo(count - 1);
      return;
    }
    this.goTo(this.activeIndexSignal() - 1);
  }

  public next(): void {
    const count = this.totalSlides();
    if (count <= 1) return;
    if (this.activeIndexSignal() >= count - 1) {
      if (this.loop) this.goTo(0);
      return;
    }
    this.goTo(this.activeIndexSignal() + 1);
  }

  public goTo(index: number): void {
    const count = this.totalSlides();
    if (count === 0) return;
    const clamped = Math.max(0, Math.min(index, count - 1));
    this.activeIndexSignal.set(clamped);
    this.activeIndexChange.emit(clamped);
  }

  public onMouseEnter(): void {
    this.isHoveredSignal.set(true);
  }

  public onMouseLeave(): void {
    this.isHoveredSignal.set(false);
    this.dragStartX = null;
  }

  public onPointerDown(event: PointerEvent): void {
    this.dragStartX = event.clientX;
  }

  public onPointerUp(event: PointerEvent): void {
    if (this.dragStartX === null) return;
    const delta = event.clientX - this.dragStartX;
    this.dragStartX = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) this.next();
      else this.prev();
    }
  }

  public onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }
  }

  private clampIndex(): void {
    const count = this.slidesSignal().length;
    if (count === 0) {
      this.activeIndexSignal.set(0);
      return;
    }
    if (this.activeIndexSignal() >= count) {
      this.activeIndexSignal.set(count - 1);
    }
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer !== null) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }
}
