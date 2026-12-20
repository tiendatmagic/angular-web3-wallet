import { Directive, Input, ElementRef, HostListener, Renderer2, OnDestroy, ViewContainerRef, ComponentRef } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective implements OnDestroy {
  @Input('appTooltip') text: string = '';
  @Input() tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'top';
  @Input() tooltipIcon: string = '';

  private static readonly HOVER_OPEN_DELAY_MS = 250;
  private static readonly EXIT_DURATION_MS = 100;

  private tooltipEl: HTMLElement | null = null;
  private iconRef: ComponentRef<IconComponent> | null = null;
  private removeListeners: (() => void)[] = [];
  private openTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private viewContainerRef: ViewContainerRef
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (!this.text) return;
    this.clearOpenTimer();
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.createTooltip();
    }, TooltipDirective.HOVER_OPEN_DELAY_MS);
  }

  @HostListener('focusin')
  onFocusIn(): void {
    if (!this.text) return;
    this.clearOpenTimer();
    this.createTooltip();
  }

  @HostListener('mouseleave')
  @HostListener('focusout')
  onMouseLeave(): void {
    this.clearOpenTimer();
    this.destroyTooltip();
  }

  ngOnDestroy(): void {
    this.clearOpenTimer();
    this.destroyTooltip(true);
  }

  private clearOpenTimer(): void {
    if (this.openTimer !== null) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
  }

  private createTooltip(): void {
    if (this.tooltipEl) return;

    this.tooltipEl = this.renderer.createElement('div');
    
    const textNode = this.renderer.createText(this.text);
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
      } catch (e) {
        console.error('Failed to create tooltip icon dynamically:', e);
      }
    }

    const classes = [
      'fixed',
      'z-[9999]',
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
      'gap-1'
    ];
    classes.forEach(c => this.renderer.addClass(this.tooltipEl!, c));

    this.renderer.appendChild(document.body, this.tooltipEl);

    this.updatePosition();

    requestAnimationFrame(() => {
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
    let top = 0;
    let left = 0;

    switch (this.tooltipPlacement) {
      case 'top':
        top = hostRect.top;
        left = hostRect.left + hostRect.width / 2;
        break;
      case 'bottom':
        top = hostRect.bottom;
        left = hostRect.left + hostRect.width / 2;
        break;
      case 'left':
        top = hostRect.top + hostRect.height / 2;
        left = hostRect.left;
        break;
      case 'right':
        top = hostRect.top + hostRect.height / 2;
        left = hostRect.right;
        break;
    }

    this.renderer.setStyle(this.tooltipEl, 'top', `${top}px`);
    this.renderer.setStyle(this.tooltipEl, 'left', `${left}px`);
    this.renderer.setStyle(this.tooltipEl, 'transform', this.getBaseTransform(active));
  }

  private destroyTooltip(immediate = false): void {
    this.removeListeners.forEach(fn => fn());
    this.removeListeners = [];

    const el = this.tooltipEl;
    const iconRef = this.iconRef;
    this.tooltipEl = null;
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
    this.renderer.setStyle(el, 'transform', this.getBaseTransform(false));

    setTimeout(() => {
      iconRef?.destroy();
      if (el.parentNode) {
        this.renderer.removeChild(document.body, el);
      }
    }, TooltipDirective.EXIT_DURATION_MS);
  }

  private getBaseTransform(active: boolean): string {
    const scale = active ? 'scale(1)' : 'scale(0.95)';
    switch (this.tooltipPlacement) {
      case 'top':
        return `translate(-50%, -100%) translateY(-6px) ${scale}`;
      case 'bottom':
        return `translate(-50%, 0) translateY(6px) ${scale}`;
      case 'left':
        return `translate(-100%, -50%) translateX(-6px) ${scale}`;
      case 'right':
        return `translate(0, -50%) translateX(6px) ${scale}`;
    }
  }
}
