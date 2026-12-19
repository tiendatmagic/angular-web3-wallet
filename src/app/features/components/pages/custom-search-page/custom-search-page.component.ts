import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CustomSearchInputComponent } from '@shared/components/custom-search-input/custom-search-input.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-custom-search-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CustomSearchInputComponent,
    TranslatePipe,
    FormsModule
  ],
  templateUrl: './custom-search-page.component.html'
})
export class CustomSearchPageComponent {
  public demoSearchQuery = signal('');
}
