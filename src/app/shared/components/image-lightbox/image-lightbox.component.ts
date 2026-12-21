import {
  Component,
  Input,
  Output,
  EventEmitter,
  DestroyRef,
  OnInit,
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
import { ButtonComponent } from '../button/button.component';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { TranslationService } from '@core/services/translation.service';

export interface LightboxImage {
  readonly src: string;
  readonly alt?: string;
  readonly title?: string;
  readonly subtitle?: string;
  readonly downloadName?: string;
}

const LIGHTBOX_EXIT_MS = 150;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

@Component({
  selector: 'app-image-lightbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, ButtonComponent, TooltipDirective],
  templateUrl: './image-lightbox.component.html',
  host: {
    class: 'block',
  },
})
export class ImageLightboxComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly translationService = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly openSignal = signal<boolean>(false);
  private readonly imagesSignal = signal<readonly LightboxImage[]>([]);
  private readonly activeIndexSignal = signal<number>(0);

  public readonly isVisible = signal<boolean>(false);
  public readonly isClosing = signal<boolean>(false);
  public readonly zoom = signal<number>(1);
  public readonly rotation = signal<number>(0);

  @Input() set isOpen(val: boolean) {
    this.openSignal.set(Boolean(val));
  }
  get isOpen(): boolean {
    return this.openSignal();
  }

  @Input() set images(val: readonly LightboxImage[] | null | undefined) {
    this.imagesSignal.set(Array.isArray(val) ? val : []);
    this.clampActiveIndex();
  }
  get images(): readonly LightboxImage[] {
    return this.imagesSignal();
  }

  @Input() set activeIndex(val: number) {
    this.activeIndexSignal.set(Number(val) || 0);
    this.clampActiveIndex();
    this.resetTransform();
  }
  get activeIndex(): number {
    return this.activeIndexSignal();
  }

  @Input() showThumbnails = true;
  @Input() showDownload = true;
  @Input() showRotate = true;
  @Input() showZoom = true;
  @Input() closeOnBackdrop = true;
  @Input() footerMeta = '';

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() activeIndexChange = new EventEmitter<number>();
  @Output() closed = new EventEmitter<void>();

  public readonly currentImage = computed<LightboxImage | null>(() => {
    const list = this.imagesSignal();
    if (list.length === 0) return null;
    const idx = Math.max(0, Math.min(this.activeIndexSignal(), list.length - 1));
    return list[idx];
  });

  public readonly hasMultiple = computed(() => this.imagesSignal().length > 1);
  public readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));
  public readonly imageTransform = computed(
    () => `scale(${this.zoom()}) rotate(${this.rotation()}deg)`
  );
  public readonly closeLabel = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('common.close');
  });
  public readonly downloadLabel = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.image_lightbox.download_btn');
  });
  public readonly labels = computed(() => {
    this.translationService.currentLang();
    return {
      previewTitle: this.translationService.t('cards.image_lightbox.preview_title'),
      thumbnailAlt: this.translationService.t('cards.image_lightbox.thumbnail_alt'),
      prevAria: this.translationService.t('cards.image_lightbox.prev_aria'),
      nextAria: this.translationService.t('cards.image_lightbox.next_aria'),
      viewImageAria: this.translationService.t('cards.image_lightbox.view_image_aria'),
      zoomOutAria: this.translationService.t('cards.image_lightbox.zoom_out_aria'),
      zoomInAria: this.translationService.t('cards.image_lightbox.zoom_in_aria'),
      rotateLeftAria: this.translationService.t('cards.image_lightbox.rotate_left_aria'),
      rotateRightAria: this.translationService.t('cards.image_lightbox.rotate_right_aria'),
      resetViewAria: this.translationService.t('cards.image_lightbox.reset_view_aria'),
    };
  });

  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastOpenState = false;

  constructor() {
    effect(() => {
      const open = this.openSignal();
      if (open === this.lastOpenState) return;
      this.lastOpenState = open;
      untracked(() => this.syncVisibility(open));
    });

    this.destroyRef.onDestroy(() => {
      if (this.closeTimer !== null) {
        clearTimeout(this.closeTimer);
        this.closeTimer = null;
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    const onKeydown = (event: KeyboardEvent) => {
      if (!this.openSignal()) return;

      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          this.close();
          break;
        case 'ArrowLeft':
          if (this.hasMultiple()) {
            event.preventDefault();
            this.prev();
          }
          break;
        case 'ArrowRight':
          if (this.hasMultiple()) {
            event.preventDefault();
            this.next();
          }
          break;
        case '+':
        case '=':
          if (this.showZoom) {
            event.preventDefault();
            this.zoomIn();
          }
          break;
        case '-':
          if (this.showZoom) {
            event.preventDefault();
            this.zoomOut();
          }
          break;
        case '0':
          if (this.showZoom || this.showRotate) {
            event.preventDefault();
            this.resetTransform();
          }
          break;
        case 'r':
        case 'R':
          if (this.showRotate) {
            event.preventDefault();
            this.rotateRight();
          }
          break;
      }
    };

    window.addEventListener('keydown', onKeydown);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onKeydown);
    });
  }

  public onBackdropClick(): void {
    if (this.closeOnBackdrop) {
      this.close();
    }
  }

  public close(): void {
    this.openSignal.set(false);
    this.isOpenChange.emit(false);
    this.closed.emit();
  }

  public prev(): void {
    const total = this.imagesSignal().length;
    if (total <= 1) return;
    const nextIdx = (this.activeIndexSignal() - 1 + total) % total;
    this.selectIndex(nextIdx);
  }

  public next(): void {
    const total = this.imagesSignal().length;
    if (total <= 1) return;
    const nextIdx = (this.activeIndexSignal() + 1) % total;
    this.selectIndex(nextIdx);
  }

  public selectIndex(index: number): void {
    const total = this.imagesSignal().length;
    if (total === 0) return;
    const clamped = Math.max(0, Math.min(index, total - 1));
    this.activeIndexSignal.set(clamped);
    this.resetTransform();
    this.activeIndexChange.emit(clamped);
  }

  public zoomIn(): void {
    this.zoom.update((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100));
  }

  public zoomOut(): void {
    this.zoom.update((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100));
  }

  public onWheel(event: WheelEvent): void {
    if (!this.showZoom) return;
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }

  public rotateLeft(): void {
    this.rotation.update((deg) => deg - 90);
  }

  public rotateRight(): void {
    this.rotation.update((deg) => deg + 90);
  }

  public resetTransform(): void {
    this.zoom.set(1);
    this.rotation.set(0);
  }

  public downloadCurrent(): void {
    if (!this.isBrowser) return;
    const current = this.currentImage();
    if (!current?.src) return;
    const link = document.createElement('a');
    link.href = current.src;
    link.download = current.downloadName || current.title || 'image';
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  private clampActiveIndex(): void {
    const total = this.imagesSignal().length;
    if (total === 0) {
      this.activeIndexSignal.set(0);
      return;
    }
    const clamped = Math.max(0, Math.min(this.activeIndexSignal(), total - 1));
    if (clamped !== this.activeIndexSignal()) {
      this.activeIndexSignal.set(clamped);
    }
  }

  private syncVisibility(open: boolean): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }

    if (open) {
      this.resetTransform();
      this.isVisible.set(true);
      this.isClosing.set(false);
    } else if (this.isVisible()) {
      this.isClosing.set(true);
      this.closeTimer = setTimeout(() => {
        this.isVisible.set(false);
        this.isClosing.set(false);
        this.closeTimer = null;
      }, LIGHTBOX_EXIT_MS);
    }
  }
}
