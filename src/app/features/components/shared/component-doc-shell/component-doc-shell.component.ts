import {
  Component,
  Input,
  computed,
  inject,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  ComponentCatalogItem,
  getCatalogNeighbors
} from '@core/config/component-catalog.config';
import { TranslationService } from '@core/services/translation.service';
import { DocSourceBundle, DocSourceService } from '@core/services/doc-source.service';
import { BreadcrumbComponent, BreadcrumbItem } from '@shared/components/breadcrumb/breadcrumb.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { CodeBlockComponent } from '@shared/components/code-block/code-block.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-component-doc-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    BreadcrumbComponent,
    BadgeComponent,
    IconComponent,
    TabGroupComponent,
    CodeBlockComponent,
    AlertComponent,
    TranslatePipe
  ],
  templateUrl: './component-doc-shell.component.html',
  host: { 'class': 'block w-full' }
})
export class ComponentDocShellComponent {
  private readonly translationService = inject(TranslationService);
  private readonly docSourceService = inject(DocSourceService);
  private readonly slugSignal = signal<string>('');
  private loadRequestId = 0;

  @Input({ required: true }) set slug(value: string) {
    if (value !== this.slugSignal()) {
      this.slugSignal.set(value);
      this.activeView.set('preview');
      this.activeSourceTab.set('demo');
      this.sourceBundle.set(this.docSourceService.getCached(value) ?? null);
      this.sourceError.set(false);
      this.sourceLoading.set(false);
    }
  }
  get slug(): string {
    return this.slugSignal();
  }

  public readonly sourceViewerEnabled = this.docSourceService.isEnabled;
  public readonly activeView = signal<'preview' | 'code'>('preview');
  public readonly sourceLoading = signal<boolean>(false);
  public readonly sourceError = signal<boolean>(false);
  public readonly sourceBundle = signal<DocSourceBundle | null>(null);
  public readonly activeSourceTab = signal<'demo' | 'component'>('demo');

  public readonly neighbors = computed(() => getCatalogNeighbors(this.slugSignal()));
  public readonly current = computed<ComponentCatalogItem | undefined>(() => this.neighbors().current);
  public readonly prevItem = computed<ComponentCatalogItem | undefined>(() => this.neighbors().prev);
  public readonly nextItem = computed<ComponentCatalogItem | undefined>(() => this.neighbors().next);

  public readonly categoryLabel = computed<string>(() => {
    this.translationService.currentLang();
    const item = this.current();
    return item ? this.translationService.t(`catalog.categories.${item.category}`) : '';
  });

  public readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    this.translationService.currentLang();
    const item = this.current();
    if (!item) return [];
    return [
      { label: this.translationService.t('catalog.back_to_catalog'), url: '/home' },
      { label: this.categoryLabel() },
      { label: item.title }
    ];
  });

  public readonly viewModeTabs = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'preview', label: this.translationService.t('catalog.example_preview'), icon: 'eye' },
      { value: 'code', label: this.translationService.t('catalog.example_code'), icon: 'code' }
    ];
  });

  public readonly sourceTabs = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    const bundle = this.sourceBundle();
    const demoCount = bundle?.demo.length ?? 0;
    const compCount = bundle?.component.length ?? 0;
    return [
      {
        value: 'demo',
        label: this.translationService.t('catalog.source_tab_demo'),
        badge: bundle ? String(demoCount) : undefined
      },
      {
        value: 'component',
        label: this.translationService.t('catalog.source_tab_component'),
        badge: bundle ? String(compCount) : undefined
      }
    ];
  });

  public readonly demoFiles = computed(() => this.sourceBundle()?.demo ?? []);
  public readonly componentFiles = computed(() => this.sourceBundle()?.component ?? []);

  public onViewModeChange(mode: string): void {
    if (!this.sourceViewerEnabled) return;
    if (mode !== 'preview' && mode !== 'code') return;

    this.activeView.set(mode);
    if (mode === 'code' && !this.sourceBundle() && !this.sourceLoading()) {
      void this.fetchSources(this.slugSignal());
    }
  }

  public onSourceTabChange(tab: string): void {
    if (tab === 'demo' || tab === 'component') {
      this.activeSourceTab.set(tab);
    }
  }

  private async fetchSources(slug: string): Promise<void> {
    if (!slug) return;
    const requestId = ++this.loadRequestId;
    this.sourceLoading.set(true);
    this.sourceError.set(false);
    try {
      const bundle = await this.docSourceService.load(slug);
      if (requestId === this.loadRequestId && this.slugSignal() === slug) {
        this.sourceBundle.set(bundle);
      }
    } catch {
      if (requestId === this.loadRequestId && this.slugSignal() === slug) {
        this.sourceError.set(true);
      }
    } finally {
      if (requestId === this.loadRequestId && this.slugSignal() === slug) {
        this.sourceLoading.set(false);
      }
    }
  }
}
