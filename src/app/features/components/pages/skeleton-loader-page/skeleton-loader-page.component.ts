import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CustomSliderComponent } from '@shared/components/custom-slider/custom-slider.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

type SkeletonLayoutType = 'table' | 'dashboard' | 'card-grid' | 'form' | 'list';

@Component({
  selector: 'app-skeleton-loader-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    TabGroupComponent,
    CustomSwitchComponent,
    CustomSliderComponent,
    SkeletonLoaderComponent,
    TranslatePipe
  ],
  templateUrl: './skeleton-loader-page.component.html'
})
export class SkeletonLoaderPageComponent {
  public readonly activeType = signal<SkeletonLayoutType>('table');
  public readonly rows = signal<number>(5);
  public readonly cols = signal<number>(5);
  public readonly cards = signal<number>(6);
  public readonly showHeader = signal<boolean>(true);

  public readonly typeOptions: TabOption[] = [
    { value: 'table', label: 'Table', icon: 'tables' },
    { value: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { value: 'card-grid', label: 'Card Grid', icon: 'grid' },
    { value: 'form', label: 'Form', icon: 'edit' },
    { value: 'list', label: 'List', icon: 'list' }
  ];
}
