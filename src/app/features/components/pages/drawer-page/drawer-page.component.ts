import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, inject } from '@angular/core';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { DrawerComponent } from '@shared/components/drawer/drawer.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-drawer-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    AlertComponent,
    DrawerComponent,
    TranslatePipe
  ],
  templateUrl: './drawer-page.component.html'
})
export class DrawerPageComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);
  public readonly demoDrawerOpen = signal<boolean>(false);
  public readonly demoDrawerPosition = signal<'right' | 'left' | 'bottom'>('right');

  public openDemoDrawer(pos: 'right' | 'left' | 'bottom' = 'right'): void {
    this.demoDrawerPosition.set(pos);
    this.demoDrawerOpen.set(true);
  }
}
