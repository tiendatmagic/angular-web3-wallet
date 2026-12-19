import { Component, ChangeDetectionStrategy } from '@angular/core';
import { computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { BreadcrumbItem } from '@shared/components/breadcrumb/breadcrumb.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-breadcrumb-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    BreadcrumbComponent,
    TranslatePipe
  ],
  templateUrl: './breadcrumb-page.component.html'
})
export class BreadcrumbPageComponent {
  private readonly translationService = inject(TranslationService);
  public readonly demoBreadcrumbItems = computed<BreadcrumbItem[]>(() => {
    this.translationService.currentLang();
    return [
      { label: this.translationService.t('showcase.breadcrumb_dashboard'), url: '/home' },
      { label: this.translationService.t('showcase.breadcrumb_ui_kit'), url: '/home' },
      { label: this.translationService.t('showcase.breadcrumb_new_components'), icon: 'sparkles' }
    ];
  });
}
