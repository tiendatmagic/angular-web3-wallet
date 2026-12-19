import {
  Component,
  Input,
  computed,
  inject,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '@core/services/translation.service';
import { DocSourceService } from '@core/services/doc-source.service';
import { CardComponent } from '../card/card.component';
import { IconComponent } from '../icon/icon.component';
import { TabGroupComponent, TabOption } from '../tab-group/tab-group.component';
import { CodeBlockComponent, CodeFile } from '../code-block/code-block.component';

@Component({
  selector: 'app-doc-example',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CardComponent, IconComponent, TabGroupComponent, CodeBlockComponent],
  templateUrl: './doc-example.component.html',
  host: { 'class': 'block w-full' }
})
export class DocExampleComponent {
  private readonly translationService = inject(TranslationService);
  private readonly docSourceService = inject(DocSourceService);

  public readonly sourceViewerEnabled = this.docSourceService.isEnabled;

  @Input() title: string = '';
  @Input() icon: string = '';
  @Input() files: CodeFile[] = [];
  @Input() code: string = '';
  @Input() language: string = 'html';
  @Input() fileName: string = '';
  @Input() maxHeight: string = '420px';

  @Input() set defaultView(value: 'preview' | 'code') {
    this.activeView.set(value === 'code' ? 'code' : 'preview');
  }

  public readonly activeView = signal<'preview' | 'code'>('preview');

  public readonly viewTabs = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'preview', label: this.translationService.t('catalog.example_preview'), icon: 'eye' },
      { value: 'code', label: this.translationService.t('catalog.example_code'), icon: 'code' }
    ];
  });

  public get hasCode(): boolean {
    if (!this.sourceViewerEnabled) return false;
    return (this.files && this.files.length > 0) || Boolean(this.code.trim());
  }

  public onViewChange(value: string): void {
    if (!this.sourceViewerEnabled) return;
    if (value === 'preview' || value === 'code') {
      this.activeView.set(value);
    }
  }
}
