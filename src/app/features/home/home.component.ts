import { Component, signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  COMPONENT_CATALOG,
  COMPONENT_CATEGORIES,
  ComponentCategory,
  ComponentCatalogItem
} from '@core/config/component-catalog.config';
import { TranslationService } from '@core/services/translation.service';
import { CustomSearchInputComponent } from '@shared/components/custom-search-input/custom-search-input.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { ComponentPreviewComponent } from './components/component-preview/component-preview.component';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    CustomSearchInputComponent,
    TabGroupComponent,
    BadgeComponent,
    EmptyStateComponent,
    ButtonComponent,
    IconComponent,
    TranslatePipe,
    ComponentPreviewComponent
  ],
  templateUrl: './home.component.html'
})
export class HomeComponent {
  private readonly translationService = inject(TranslationService);

  public readonly searchQuery = signal<string>('');
  public readonly activeCategory = signal<'all' | ComponentCategory>('all');
  public readonly totalCount = COMPONENT_CATALOG.length;

  public readonly categoryOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return COMPONENT_CATEGORIES.map(cat => ({
      value: cat.id,
      label: this.translationService.t(cat.labelKey),
      badge: cat.id === 'all'
        ? COMPONENT_CATALOG.length
        : COMPONENT_CATALOG.filter(item => item.category === cat.id).length
    }));
  });

  public readonly filteredComponents = computed<ComponentCatalogItem[]>(() => {
    this.translationService.currentLang();
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.activeCategory();

    return COMPONENT_CATALOG.filter(item => {
      const matchCategory = cat === 'all' || item.category === cat;
      if (!matchCategory) return false;
      if (!q) return true;

      const desc = this.translationService.t(item.descKey).toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        desc.includes(q) ||
        item.keywords.some(k => k.toLowerCase().includes(q))
      );
    });
  });

  public getCategoryLabel(category: ComponentCategory): string {
    return this.translationService.t(`catalog.categories.${category}`);
  }

  public resetFilters(): void {
    this.searchQuery.set('');
    this.activeCategory.set('all');
  }
}
