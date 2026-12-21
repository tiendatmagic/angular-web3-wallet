import {
  Component,
  inject,
  Input,
  ViewChild,
  ViewChildren,
  ElementRef,
  QueryList,
  AfterViewInit,
  OnDestroy,
  signal,
  effect,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { StateService } from '@core/services/state.service';
import { DropdownService } from '@core/services/dropdown.service';
import { TranslationService } from '@core/services/translation.service';
import { IconComponent } from '@shared/components/icon/icon.component';
import { LogoComponent } from '@shared/components/logo/logo.component';
import { ThemeSwitcherComponent } from '@shared/components/theme-switcher/theme-switcher.component';
import { TxSpeedSelectorComponent } from '@shared/components/tx-speed-selector/tx-speed-selector.component';
import { TooltipDirective } from '@shared/components/tooltip/tooltip.directive';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export interface NavItem {
  readonly labelKey: string;
  readonly path: string;
  readonly icon: string;
  readonly exact?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    IconComponent,
    LogoComponent,
    ThemeSwitcherComponent,
    TxSpeedSelectorComponent,
    TooltipDirective,
    TranslatePipe,
  ],
  templateUrl: './sidebar.component.html',
  host: {
    class: 'contents',
    '(document:keydown.escape)': 'onEscape($event)',
    '(document:keydown)': 'onGlobalKeyDown($event)',
  },
})
export class SidebarComponent implements AfterViewInit, OnDestroy {
  public stateService = inject(StateService);
  private readonly dropdownService = inject(DropdownService);
  public translationService = inject(TranslationService);
  private router = inject(Router);

  @Input() set enableMenuAnimation(value: boolean) {
    this.isSidebarAnimationEnabled.set(value);
  }
  public readonly isSidebarAnimationEnabled = signal<boolean>(false);

  @ViewChild('desktopNavEl') desktopNavEl?: ElementRef<HTMLElement>;
  @ViewChildren('desktopNavItemEl') desktopNavItemEls?: QueryList<ElementRef<HTMLAnchorElement>>;

  public readonly indicatorStyle = signal<{
    top: string;
    height: string;
    left: string;
    width: string;
    ready: boolean;
    animated: boolean;
  }>({
    top: '0px',
    height: '0px',
    left: '0px',
    width: '0px',
    ready: false,
    animated: false
  });

  private resizeObserver?: ResizeObserver;
  private routerSub?: Subscription;
  private readonly pendingTimers = new Set<ReturnType<typeof setTimeout>>();

  public readonly navItems: readonly NavItem[] = [
    { labelKey: 'nav.home', path: '/home', icon: 'home', exact: false },
    { labelKey: 'nav.web3_demo', path: '/web3-demo', icon: 'wallet' },
    { labelKey: 'nav.about', path: '/about', icon: 'info' },
    { labelKey: 'nav.contact', path: '/contact', icon: 'send' },
  ];

  constructor() {
    effect(() => {
      const isAnimEnabled = this.isSidebarAnimationEnabled();
      this.stateService.isSidebarCollapsed();

      if (isAnimEnabled) {
        this.updateIndicatorPosition(false);
        requestAnimationFrame(() => {
          this.updateIndicatorPosition(false);
          requestAnimationFrame(() => {
            if (this.indicatorStyle().ready) {
              this.indicatorStyle.update((s) => ({ ...s, animated: true }));
            }
          });
        });
      } else {
        this.indicatorStyle.set({
          top: '0px',
          height: '0px',
          left: '0px',
          width: '0px',
          ready: false,
          animated: false
        });
      }
    });
  }

  ngAfterViewInit(): void {
    this.updateIndicatorPosition(false);

    requestAnimationFrame(() => {
      this.updateIndicatorPosition(false);
      requestAnimationFrame(() => {
        if (this.indicatorStyle().ready) {
          this.indicatorStyle.update((s) => ({ ...s, animated: true }));
        }
      });
    });

    this.scheduleIndicatorUpdate(50);
    this.scheduleIndicatorUpdate(150);
    this.scheduleIndicatorUpdate(250);

    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        this.updateIndicatorPosition(true);
      });
    }

    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isSidebarAnimationEnabled()) {
          this.scheduleIndicatorUpdate(0);
        }
      });

    this.setupResizeObserver();
  }

  private scheduleIndicatorUpdate(delayMs: number): void {
    const timer = setTimeout(() => {
      this.pendingTimers.delete(timer);
      this.updateIndicatorPosition(true);
    }, delayMs);
    this.pendingTimers.add(timer);
  }

  ngOnDestroy(): void {
    this.pendingTimers.forEach((timer) => clearTimeout(timer));
    this.pendingTimers.clear();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') return;

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    this.resizeObserver = new ResizeObserver(() => {
      if (this.isSidebarAnimationEnabled()) {
        this.updateIndicatorPosition(true);
      }
    });

    if (this.desktopNavEl?.nativeElement) {
      this.resizeObserver.observe(this.desktopNavEl.nativeElement);
    }

    if (this.desktopNavItemEls) {
      this.desktopNavItemEls.forEach((item) => {
        if (item.nativeElement) {
          this.resizeObserver?.observe(item.nativeElement);
        }
      });
    }
  }

  public onEscape(event: Event): void {
    if (event.defaultPrevented || !this.stateService.showMobileMenu()) return;
    if (this.dropdownService.activeDropdownId()) return;
    if (typeof document !== 'undefined') {
      if (document.querySelector('.time-picker-popover')) return;
      const otherModal = document.querySelector('.z-\\[70\\][aria-modal="true"], .drawer-backdrop[aria-modal="true"]');
      if (otherModal) return;
    }
    event.preventDefault();
    this.stateService.showMobileMenu.set(false);
  }

  public onGlobalKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || typeof window === 'undefined' || window.innerWidth < 1024) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target) {
      const tag = target.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) {
        return;
      }
    }
    const isBracket = event.key === '[' && !event.ctrlKey && !event.metaKey && !event.altKey;
    const isModB = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'b';
    if (isBracket || isModB) {
      event.preventDefault();
      this.stateService.toggleSidebarCollapse();
    }
  }

  public getActiveIndex(): number {
    const activeIdx = this.navItems.findIndex((item) =>
      this.router.isActive(item.path, {
        paths: item.exact ? 'exact' : 'subset',
        queryParams: 'ignored',
        fragment: 'ignored',
        matrixParams: 'ignored'
      })
    );
    if (activeIdx !== -1) {
      return activeIdx;
    }

    const currentUrl = this.router.url.split('?')[0].split('#')[0];
    return this.navItems.findIndex((item) => {
      if (item.exact || item.path === '/') {
        return currentUrl === item.path;
      }
      if (item.path === '/home') {
        return (
          currentUrl === '/' ||
          currentUrl === '' ||
          currentUrl === '/home' ||
          currentUrl.startsWith('/home/')
        );
      }
      return currentUrl === item.path || currentUrl.startsWith(item.path + '/');
    });
  }

  public onNavItemClick(index: number): void {
    if (this.isSidebarAnimationEnabled()) {
      const items = this.desktopNavItemEls?.toArray();
      if (items && items[index]) {
        const activeEl = items[index].nativeElement;
        if (activeEl.offsetHeight > 0) {
          this.indicatorStyle.set({
            top: `${activeEl.offsetTop}px`,
            height: `${activeEl.offsetHeight}px`,
            left: `${activeEl.offsetLeft}px`,
            width: `${activeEl.offsetWidth}px`,
            ready: true,
            animated: true
          });
        }
      }
    }
  }

  public updateIndicatorPosition(enableAnimation: boolean = true): void {
    if (!this.isSidebarAnimationEnabled()) return;
    if (!this.desktopNavItemEls || !this.desktopNavEl) return;

    const items = this.desktopNavItemEls.toArray();
    const activeIdx = this.getActiveIndex();

    if (activeIdx !== -1 && items[activeIdx]) {
      const activeEl = items[activeIdx].nativeElement;
      if (activeEl.offsetHeight === 0) return;

      const nextTop = `${activeEl.offsetTop}px`;
      const nextHeight = `${activeEl.offsetHeight}px`;
      const nextLeft = `${activeEl.offsetLeft}px`;
      const nextWidth = `${activeEl.offsetWidth}px`;

      const current = this.indicatorStyle();
      const shouldAnimate = enableAnimation && current.ready;

      this.indicatorStyle.set({
        top: nextTop,
        height: nextHeight,
        left: nextLeft,
        width: nextWidth,
        ready: true,
        animated: shouldAnimate
      });
    } else {
      const current = this.indicatorStyle();
      if (current.ready) {
        this.indicatorStyle.set({
          top: '0px',
          height: '0px',
          left: '0px',
          width: '0px',
          ready: false,
          animated: false
        });
      }
    }
  }
}

