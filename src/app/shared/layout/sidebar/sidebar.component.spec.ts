import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SidebarComponent } from './sidebar.component';
import { Web3Service } from '@core/services/web3.service';
import { StateService } from '@core/services/state.service';
import { UiStateService } from '@core/services/ui-state.service';

const web3ServiceMock = {
  isEnabled: false,
  address: signal<string | null>(null),
  chainId: signal<number | null>(null),
  isConnected: signal(false),
  balance: signal('0.0000'),
  isBalanceLoading: signal(false),
  networkName: signal(''),
  isWrongChain: signal(false),
  chainSymbol: signal('ETH'),
  txSpeed: signal<'default' | 'fast' | 'custom'>('default'),
  gasMultiplier: signal(2),
  showWrongChainModal: signal(false),
  configuredChainId: signal('42161'),
  POPULAR_CHAINS: [],
  connect: async () => {},
  openNetworkModal: async () => {},
  openAccountModal: async () => {},
  disconnect: async () => {},
  switchNetwork: async () => {},
  getSigner: async () => null,
  getProvider: () => null,
  getGasOverrides: async () => ({}),
};

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;
  let stateService: StateService;
  let uiStateService: UiStateService;
  let storage: Map<string, string>;
  let originalLocalStorage: PropertyDescriptor | undefined;

  beforeEach(async () => {
    vi.useFakeTimers();
    storage = new Map<string, string>();
    originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => {
          storage.set(key, String(value));
        },
        removeItem: (key: string) => {
          storage.delete(key);
        },
        clear: () => {
          storage.clear();
        },
      },
    });

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1280,
    });

    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideRouter([]),
        { provide: Web3Service, useValue: web3ServiceMock },
      ],
    }).compileComponents();

    uiStateService = TestBed.inject(UiStateService);
    uiStateService.isSidebarCollapsed.set(false);
    stateService = TestBed.inject(StateService);

    fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture?.destroy();
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    }
    vi.useRealTimers();
  });

  it('keeps nav labels and logo text truncated with ellipsis without opacity fade', () => {
    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(aside.classList.contains('w-64')).toBe(true);

    const logoLines = fixture.nativeElement.querySelectorAll('aside a[routerLink="/"] > div > span') as NodeListOf<HTMLElement>;
    expect(logoLines.length).toBe(2);
    logoLines.forEach((line) => {
      expect(line.classList.contains('truncate')).toBe(true);
    });

    const navLabels = fixture.nativeElement.querySelectorAll('nav a span') as NodeListOf<HTMLElement>;
    expect(navLabels.length).toBeGreaterThan(0);
    expect(navLabels[0].classList.contains('truncate')).toBe(true);
    expect(navLabels[0].classList.contains('min-w-0')).toBe(true);
    expect(navLabels[0].className).not.toContain('opacity-');
    expect(navLabels[0].className).not.toContain('transition-[opacity');

    stateService.toggleSidebarCollapse();
    fixture.detectChanges();

    expect(aside.classList.contains('w-20')).toBe(true);
    expect(navLabels[0].className).not.toContain('opacity-');
    expect(navLabels[0].getAttribute('aria-hidden')).toBe('true');
    expect(storage.get('angular_web3_sidebar_collapsed')).toBeUndefined();

    vi.advanceTimersByTime(260);
    expect(storage.get('angular_web3_sidebar_collapsed')).toBe('true');
  });

  it('toggles sidebar with keyboard shortcuts and ignores inputs', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(stateService.isSidebarCollapsed()).toBe(false);
    input.remove();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(stateService.isSidebarCollapsed()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true }));
    expect(stateService.isSidebarCollapsed()).toBe(false);
  });

  it('keeps transition durations strictly under 300ms', () => {
    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(aside.className).toContain('duration-[240ms]');
    expect(aside.className).not.toContain('duration-300');
    expect(aside.className).not.toContain('transition-all');
    expect(aside.className).not.toContain('transition-colors');
  });

  it('uses lg breakpoint for desktop sidebar and ignores collapse shortcuts on tablet width', () => {
    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(aside.classList.contains('lg:flex')).toBe(true);
    expect(aside.classList.contains('md:flex')).toBe(false);

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 769,
    });

    document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(stateService.isSidebarCollapsed()).toBe(false);
  });
});
