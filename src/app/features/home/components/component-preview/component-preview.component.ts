import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-component-preview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './component-preview.component.html',
  host: { 'class': 'block w-full' }
})
export class ComponentPreviewComponent {
  @Input({ required: true }) slug: string = '';
}
