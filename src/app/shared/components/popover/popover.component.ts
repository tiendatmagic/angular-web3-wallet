import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  TemplateRef,
  ViewContainerRef,
  EmbeddedViewRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnDestroy,
  NgZone,
  inject,
  signal,
  effect,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { DropdownService } from '@core/services/dropdown.service';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
export type PopoverTrigger = 'click' | 'hover';
export type PopoverWidth = 'auto' | 'sm' | 'md' | 'lg';

const POPOVER_EXIT_DURATION_MS = 120;

@Component({
  selector: 'app-popover',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './popover.component.html',
  host: {
    class: 'inline-block align-middle',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class PopoverComponent implements OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dropdownService = inject(DropdownService);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  public readonly instanceId = 'popover_' + Math.random().toString(36).substring(2, 9);

  @ViewChild('triggerEl') triggerEl?: ElementRef<HTMLElement>;
  @ViewChild('popoverTemplate') popoverTemplate?: TemplateRef<unknown>;

  @Input() title = '';
  @Input() description = '';
  @Input() placement: PopoverPlacement = 'bottom';
  @Input() trigger: PopoverTrigger = 'click';
  @Input() width: PopoverWidth = 'sm';
  @Input() offset = 10;
  @Input() showArrow = true;
  @Input() showClose = false;
  @Input() disabled = false;
  @Input() closeOnOutsideClick = true;
  @Input() panelClass = '';

  @Input() set open(val: boolean) {
    const next = Boolean(val);
    if (next === this._open) return;
    this._open = next;
    if (next) {
      this.openPopover(false);
    } else {
      this.closePopover(false);
    }
  }
  get open(): boolean {
    return this._open;
  }

  @Output() openChange = new EventEmitter<boolean>();

  public readonly isOpen = signal<boolean>(false);
  public readonly isClosing = signal<boolean>(false);
  public readonly resolvedPlacement = signal<PopoverPlacement>('bottom');
  public readonly positionStyle = signal<{ top: string; left: string }>({
    top: '-9999px',
    left: '-9999px',
  });
  public readonly arrowStyle = signal<{ top?: string; left?: string }>({});

  private _open = false;
  private portalRef: EmbeddedViewRef<unknown> | null = null;
  private portalEl: HTMLElement | null = null;
  private hoverCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private exitCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollListener: ((e: Event) => void) | null = null;
  private resizeListener: (() => void) | null = null;
  private rafId: number | null = null;

  constructor() {
    effect(() => {
      const activeId = this.dropdownService.activeDropdownId();
      if (this.isOpen() && activeId !== this.instanceId) {
        this.closePopover(true);
      }
    });
  }

  ngOnDestroy(): void {
    this.clearHoverTimer();
    this.clearExitTimer();
    this.teardownListeners();
    this.destroyPortal();
    this.dropdownService.close(this.instanceId);
  }

  public get motionClass(): string {
    if (this.isClosing()) {
      return 'animate-popover-out pointer-events-none';
    }
    switch (this.resolvedPlacement()) {
      case 'top':
        return 'animate-popover-in-top';
      case 'left':
        return 'animate-popover-in-left';
      case 'right':
        return 'animate-popover-in-right';
      case 'bottom':
      default:
        return 'animate-popover-in-bottom';
    }
  }

  public get widthClass(): string {
    switch (this.width) {
      case 'auto':
        return 'w-auto max-w-[min(360px,calc(100vw-16px))]';
      case 'md':
        return 'w-[300px] max-w-[calc(100vw-16px)]';
      case 'lg':
        return 'w-[360px] max-w-[calc(100vw-16px)]';
      case 'sm':
      default:
        return 'w-[240px] max-w-[calc(100vw-16px)]';
    }
  }

  public onTriggerClick(event: Event): void {
    if (this.disabled || this.trigger !== 'click') return;
    event.stopPropagation();
    this.toggle();
  }

  public onTriggerMouseEnter(): void {
    if (this.disabled || this.trigger !== 'hover') return;
    this.clearHoverTimer();
    this.openPopover(true);
  }

  public onTriggerMouseLeave(): void {
    if (this.trigger !== 'hover') return;
    this.scheduleHoverClose();
  }

  public onPanelMouseEnter(): void {
    if (this.trigger !== 'hover') return;
    this.clearHoverTimer();
  }

  public onPanelMouseLeave(): void {
    if (this.trigger !== 'hover') return;
    this.scheduleHoverClose();
  }

  public onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen() || !this.closeOnOutsideClick) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (this.elementRef.nativeElement.contains(target)) return;
    if (this.portalEl?.contains(target)) return;
    this.closePopover(true);
  }

  public onEscape(event?: Event): void {
    if (!this.isOpen()) return;
    event?.preventDefault();
    this.closePopover(true);
  }

  public toggle(): void {
    if (this.isOpen()) {
      this.closePopover(true);
    } else {
      this.openPopover(true);
    }
  }

  public openPopover(emit = true): void {
    if (this.disabled) return;
    if (this.isOpen() && !this.isClosing()) return;
    this.clearHoverTimer();
    this.clearExitTimer();
    this._open = true;
    this.isClosing.set(false);
    this.resolvedPlacement.set(this.placement);
    this.dropdownService.open(this.instanceId);
    this.isOpen.set(true);
    this.mountPortal();
    this.updatePosition();
    this.attachListeners();
    this.schedulePositionUpdate();
    if (emit) {
      this.openChange.emit(true);
    }
  }

  public closePopover(emit = true): void {
    this.clearHoverTimer();
    if (!this.isOpen() && !this.portalRef) return;
    if (this.isClosing()) return;
    this._open = false;
    this.isOpen.set(false);
    this.teardownListeners();
    this.dropdownService.close(this.instanceId);
    if (emit) {
      this.openChange.emit(false);
    }

    if (this.portalRef && this.isBrowser) {
      this.isClosing.set(true);
      this.portalRef.detectChanges();
      this.exitCloseTimer = setTimeout(() => {
        this.exitCloseTimer = null;
        this.isClosing.set(false);
        this.destroyPortal();
        this.cdr.markForCheck();
      }, POPOVER_EXIT_DURATION_MS);
    } else {
      this.destroyPortal();
    }
    this.cdr.markForCheck();
  }

  private mountPortal(): void {
    if (!this.isBrowser || !this.popoverTemplate || this.portalRef) return;
    this.portalRef = this.vcr.createEmbeddedView(this.popoverTemplate);
    this.portalRef.detectChanges();

    for (const node of this.portalRef.rootNodes) {
      if (node instanceof HTMLElement) {
        this.portalEl = node;
        document.body.appendChild(node);
        break;
      }
    }
  }

  private destroyPortal(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.portalRef) {
      this.portalRef.destroy();
      this.portalRef = null;
    }
    this.portalEl = null;
  }

  private scheduleHoverClose(): void {
    this.clearHoverTimer();
    this.hoverCloseTimer = setTimeout(() => {
      this.closePopover(true);
    }, 120);
  }

  private clearHoverTimer(): void {
    if (this.hoverCloseTimer !== null) {
      clearTimeout(this.hoverCloseTimer);
      this.hoverCloseTimer = null;
    }
  }

  private clearExitTimer(): void {
    if (this.exitCloseTimer !== null) {
      clearTimeout(this.exitCloseTimer);
      this.exitCloseTimer = null;
    }
  }

  private attachListeners(): void {
    if (!this.isBrowser) return;
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = () => this.schedulePositionUpdate();
      this.resizeListener = () => this.schedulePositionUpdate();
      window.addEventListener('scroll', this.scrollListener, true);
      window.addEventListener('resize', this.resizeListener);
    });
  }

  private teardownListeners(): void {
    if (!this.isBrowser) return;
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener, true);
      this.scrollListener = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
  }

  private schedulePositionUpdate(): void {
    if (!this.isBrowser) return;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.updatePosition();
    });
  }

  public updatePosition(): void {
    if (!this.isBrowser || !this.triggerEl?.nativeElement || !this.portalEl) return;

    const triggerRect = this.triggerEl.nativeElement.getBoundingClientRect();
    const panelRect = this.portalEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const gap = this.offset;

    let placement: PopoverPlacement = this.placement;

    if (placement === 'bottom' && triggerRect.bottom + gap + panelRect.height + margin > vh) {
      if (triggerRect.top - gap - panelRect.height - margin >= 0) {
        placement = 'top';
      }
    } else if (placement === 'top' && triggerRect.top - gap - panelRect.height - margin < 0) {
      if (triggerRect.bottom + gap + panelRect.height + margin <= vh) {
        placement = 'bottom';
      }
    } else if (placement === 'right' && triggerRect.right + gap + panelRect.width + margin > vw) {
      if (triggerRect.left - gap - panelRect.width - margin >= 0) {
        placement = 'left';
      }
    } else if (placement === 'left' && triggerRect.left - gap - panelRect.width - margin < 0) {
      if (triggerRect.right + gap + panelRect.width + margin <= vw) {
        placement = 'right';
      }
    }

    let top = 0;
    let left = 0;

    switch (placement) {
      case 'top':
        top = triggerRect.top - panelRect.height - gap;
        left = triggerRect.left + triggerRect.width / 2 - panelRect.width / 2;
        break;
      case 'left':
        top = triggerRect.top + triggerRect.height / 2 - panelRect.height / 2;
        left = triggerRect.left - panelRect.width - gap;
        break;
      case 'right':
        top = triggerRect.top + triggerRect.height / 2 - panelRect.height / 2;
        left = triggerRect.right + gap;
        break;
      case 'bottom':
      default:
        top = triggerRect.bottom + gap;
        left = triggerRect.left + triggerRect.width / 2 - panelRect.width / 2;
        break;
    }

    left = Math.max(margin, Math.min(left, vw - panelRect.width - margin));
    top = Math.max(margin, Math.min(top, vh - panelRect.height - margin));

    const arrow: { top?: string; left?: string } = {};
    const arrowPadding = 14;
    if (placement === 'top' || placement === 'bottom') {
      const centerX = triggerRect.left + triggerRect.width / 2 - left;
      arrow.left = `${Math.max(arrowPadding, Math.min(centerX, panelRect.width - arrowPadding))}px`;
    } else {
      const centerY = triggerRect.top + triggerRect.height / 2 - top;
      arrow.top = `${Math.max(arrowPadding, Math.min(centerY, panelRect.height - arrowPadding))}px`;
    }

    this.resolvedPlacement.set(placement);
    this.positionStyle.set({ top: `${Math.round(top)}px`, left: `${Math.round(left)}px` });
    this.arrowStyle.set(arrow);
    this.portalRef?.detectChanges();
  }
}
