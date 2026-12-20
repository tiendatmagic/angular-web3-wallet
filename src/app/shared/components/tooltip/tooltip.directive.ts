import { Directive, Input, ElementRef, HostListener, Renderer2, OnDestroy, OnChanges, SimpleChanges, ViewContainerRef, ComponentRef } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective implements OnDestroy, OnChanges {
  private static readonly HOVER_OPEN_DELAY_MS = 250;
  private static readonly EXIT_DURATION_MS = 100;

  @Input('appTooltip') text: string = '';
  @Input() tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'top';
  @Input() tooltipIcon: string = '';
  @Input() tooltipDelay: number = TooltipDirective.HOVER_OPEN_DELAY_MS;
  @Input() tooltipDisabled: boolean = false;

  private tooltipEl: HTMLElement | null = null;
  private textNode: Text | null = null;
  private iconRef: ComponentRef<IconComponent> | null = null;
  private removeListeners: (() => void)[] = [];
  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private rafId: number | null = null;
  private isPointerInside = false;
  private readonly exitTimers = new Set<ReturnType<typeof setTimeout>>();

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private viewContainerRef: ViewContainerRef
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.isPointerInside = true;
    if (!this.text || this.tooltipDisabled) return;
    this.scheduleOpen();
  }

  @HostListener('focusin')
  onFocusIn(): void {
    if (!this.text || this.tooltipDisabled) return;
    this.clearOpenTimer();
    this.createTooltip();
  }

  @HostListener('mouseleave')
  @HostListener('focusout')
  onMouseLeave(): void {
    this.isPointerInside = false;
    this.clearOpenTimer();
    this.destroyTooltip();
  }

  @HostListener('click')
  onClick(): void {
    this.isPointerInside = false;
    this.clearOpenTimer();
    this.destroyTooltip(true);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['text'] || changes['tooltipDisabled']) {
      if (!this.text || this.tooltipDisabled) {
        this.clearOpenTimer();
        this.destroyTooltip(true);
        return;
      }

      if (this.tooltipEl) {
        if (changes['text'] && this.textNode) {
          this.textNode.nodeValue = this.text;
        }
        this.updatePosition(true);
        return;
      }

      if (this.isPointerInside && this.openTimer === null) {
        this.scheduleOpen();
      }
    }
  }

  private scheduleOpen(): void {
    this.clearOpenTimer();
    const delay = Math.max(0, this.tooltipDelay);
    if (delay === 0) {
      this.createTooltip();
      return;
    }
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.createTooltip();
    }, delay);
  }

  ngOnDestroy(): void {
    this.clearOpenTimer();
    this.exitTimers.forEach((timer) => clearTimeout(timer));
    this.exitTimers.clear();
    this.destroyTooltip(true);
  }

  private clearOpenTimer(): void {
    if (this.openTimer !== null) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
  }

  private createTooltip(): void {
    if (this.tooltipEl || typeof document === 'undefined' || typeof window === 'undefined') return;

    this.tooltipEl = this.renderer.createElement('div');
    
    const textNode = this.renderer.createText(this.text);
    this.textNode = textNode;
    this.renderer.appendChild(this.tooltipEl, textNode);

    if (this.tooltipIcon) {
      try {
        this.iconRef = this.viewContainerRef.createComponent(IconComponent);
        this.iconRef.instance.name = this.tooltipIcon;
        const iconEl = this.iconRef.location.nativeElement;
        this.renderer.addClass(iconEl, 'w-3.5');
        this.renderer.addClass(iconEl, 'h-3.5');
        this.renderer.addClass(iconEl, 'ml-1.5');
        this.renderer.addClass(iconEl, 'text-slate-300');
        this.renderer.addClass(iconEl, 'inline-flex');
        this.renderer.appendChild(this.tooltipEl, iconEl);
        this.iconRef.changeDetectorRef.detectChanges();
      } catch (e) {
        console.error('Failed to create tooltip icon dynamically:', e);
      }
    }

    const classes = [
      'fixed',
      'z-[95]',
      'px-2.5',
      'py-1.5',
      'text-[11px]',
      'font-bold',
      'text-slate-100',
      'dark:text-slate-200',
      'bg-slate-950/90',
      'dark:bg-slate-900/95',
      'border',
      'border-slate-800/80',
      'dark:border-slate-700/50',
      'rounded-lg',
      'shadow-lg',
      'shadow-black/25',
      'pointer-events-none',
      'select-none',
      'backdrop-blur-sm',
      'opacity-0',
      'transition-[opacity,transform]',
      'duration-100',
      'ease-out',
      'flex',
      'items-center',
      'gap-1',
      'whitespace-nowrap'
    ];
    classes.forEach(c => this.renderer.addClass(this.tooltipEl!, c));

    this.renderer.appendChild(document.body, this.tooltipEl);

    this.updatePosition();

    this.cancelScheduledFrame();
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      if (this.tooltipEl) {
        this.renderer.removeClass(this.tooltipEl, 'opacity-0');
        this.updatePosition(true);
      }
    });

    const scrollListener = this.renderer.listen('window', 'scroll', () => this.destroyTooltip());
    const resizeListener = this.renderer.listen('window', 'resize', () => this.destroyTooltip());
    this.removeListeners.push(scrollListener, resizeListener);
  }

  private updatePosition(active = false): void {
    if (!this.tooltipEl) return;

    const hostRect = this.el.nativeElement.getBoundingClientRect();
    const tipWidth = this.tooltipEl.offsetWidth;
    const tipHeight = this.tooltipEl.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const margin = 8;

    let placement = this.tooltipPlacement;
    if (placement === 'top' && hostRect.top - tipHeight - gap < margin && hostRect.bottom + tipHeight + gap <= vh - margin) {
      placement = 'bottom';
    } else if (placement === 'bottom' && hostRect.bottom + tipHeight + gap > vh - margin && hostRect.top - tipHeight - gap >= margin) {
      placement = 'top';
    } else if (placement === 'left' && hostRect.left - tipWidth - gap < margin && hostRect.right + tipWidth + gap <= vw - margin) {
      placement = 'right';
    } else if (placement === 'right' && hostRect.right + tipWidth + gap > vw - margin && hostRect.left - tipWidth - gap >= margin) {
      placement = 'left';
    }

    let top = 0;
    let left = 0;
    let transformOrigin = 'bottom center';

    switch (placement) {
      case 'top':
        top = hostRect.top - tipHeight - gap;
        left = hostRect.left + (hostRect.width - tipWidth) / 2;
        transformOrigin = 'bottom center';
        break;
      case 'bottom':
        top = hostRect.bottom + gap;
        left = hostRect.left + (hostRect.width - tipWidth) / 2;
        transformOrigin = 'top center';
        break;
      case 'left':
        top = hostRect.top + (hostRect.height - tipHeight) / 2;
        left = hostRect.left - tipWidth - gap;
        transformOrigin = 'right center';
        break;
      case 'right':
        top = hostRect.top + (hostRect.height - tipHeight) / 2;
        left = hostRect.right + gap;
        transformOrigin = 'left center';
        break;
    }

    const clampedLeft = Math.max(margin, Math.min(left, vw - tipWidth - margin));
    const clampedTop = Math.max(margin, Math.min(top, vh - tipHeight - margin));

    this.tooltipEl.dataset['placement'] = placement;
    this.renderer.setStyle(this.tooltipEl, 'transform-origin', transformOrigin);
    this.renderer.setStyle(this.tooltipEl, 'top', `${clampedTop}px`);
    this.renderer.setStyle(this.tooltipEl, 'left', `${clampedLeft}px`);
    this.renderer.setStyle(this.tooltipEl, 'transform', active ? 'scale(1)' : 'scale(0.95)');
  }

  private cancelScheduledFrame(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private destroyTooltip(immediate = false): void {
    this.cancelScheduledFrame();
    this.removeListeners.forEach(fn => fn());
    this.removeListeners = [];

    const el = this.tooltipEl;
    const iconRef = this.iconRef;
    this.tooltipEl = null;
    this.textNode = null;
    this.iconRef = null;

    if (!el) {
      iconRef?.destroy();
      return;
    }

    if (immediate) {
      iconRef?.destroy();
      if (el.parentNode) {
        this.renderer.removeChild(document.body, el);
      }
      return;
    }

    this.renderer.addClass(el, 'opacity-0');
    this.renderer.setStyle(el, 'transform', 'scale(0.95)');

    const exitTimer = setTimeout(() => {
      this.exitTimers.delete(exitTimer);
      iconRef?.destroy();
      if (el.parentNode) {
        this.renderer.removeChild(document.body, el);
      }
    }, TooltipDirective.EXIT_DURATION_MS);
    this.exitTimers.add(exitTimer);
  }
}
