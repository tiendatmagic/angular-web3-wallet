import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-stat-card-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    StatCardComponent,
    TranslatePipe
  ],
  templateUrl: './stat-card-page.component.html'
})
export class StatCardPageComponent {
}
