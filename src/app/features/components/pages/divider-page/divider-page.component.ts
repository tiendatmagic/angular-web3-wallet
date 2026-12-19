import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { DividerComponent } from '@shared/components/divider/divider.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-divider-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    DividerComponent,
    TranslatePipe
  ],
  templateUrl: './divider-page.component.html'
})
export class DividerPageComponent {
}
