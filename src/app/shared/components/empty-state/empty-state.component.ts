import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
  templateUrl: './empty-state.component.html',
  host: { 'class': 'block w-full' },
})
export class EmptyStateComponent {
  public translationService = inject(TranslationService);

  @Input() iconName: string = 'search';
  @Input() title?: string;
  @Input() description?: string;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  get displayTitle(): string {
    if (this.title !== undefined) return this.title;
    return this.translationService.translate('table_ui.empty_title');
  }

  get displayDescription(): string {
    if (this.description !== undefined) return this.description;
    return this.translationService.translate('table_ui.empty_desc');
  }
}

