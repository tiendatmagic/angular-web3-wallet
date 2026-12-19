import { Component, Input, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  ComponentCatalogItem,
  getCatalogNeighbors
} from '@core/config/component-catalog.config';
import { TranslationService } from '@core/services/translation.service';
import { BreadcrumbComponent, BreadcrumbItem } from '@shared/components/breadcrumb/breadcrumb.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-component-doc-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule, BreadcrumbComponent, BadgeComponent, IconComponent, TranslatePipe],
  templateUrl: './component-doc-shell.component.html',
  host: { 'class': 'block w-full' }
})
export class ComponentDocShellComponent {
  private readonly translationService = inject(TranslationService);
  private readonly slugSignal = signal<string>('');

  @Input({ required: true }) set slug(value: string) {
    this.slugSignal.set(value);
  }
  get slug(): string {
    return this.slugSignal();
  }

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
}
