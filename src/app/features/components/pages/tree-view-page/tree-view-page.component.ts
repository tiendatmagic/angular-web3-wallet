import { Component, ChangeDetectionStrategy, ViewChild, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { TreeViewComponent, TreeNode } from '@shared/components/tree-view/tree-view.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';

@Component({
  selector: 'app-tree-view-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    TreeViewComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './tree-view-page.component.html',
})
export class TreeViewPageComponent {
  private readonly translationService = inject(TranslationService);

  @ViewChild('rbacTree') rbacTree?: TreeViewComponent;

  public readonly checkedIds = signal<string[]>(['users-view', 'orders-create']);
  public readonly selectedFolderId = signal<string>('home-component');

  public readonly rbacNodes = computed<readonly TreeNode[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'users',
        label: this.translationService.t('cards.tree_view.node_users'),
        icon: 'staffs',
        badge: '3',
        children: [
          { id: 'users-view', label: this.translationService.t('cards.tree_view.node_users_view'), icon: 'eye' },
          { id: 'users-edit', label: this.translationService.t('cards.tree_view.node_users_edit'), icon: 'edit' },
          { id: 'users-delete', label: this.translationService.t('cards.tree_view.node_users_delete'), icon: 'trash' },
        ],
      },
      {
        id: 'orders',
        label: this.translationService.t('cards.tree_view.node_orders'),
        icon: 'orders',
        badge: '3',
        children: [
          { id: 'orders-view', label: this.translationService.t('cards.tree_view.node_orders_view'), icon: 'list' },
          { id: 'orders-create', label: this.translationService.t('cards.tree_view.node_orders_create'), icon: 'plus' },
          { id: 'orders-refund', label: this.translationService.t('cards.tree_view.node_orders_refund'), icon: 'refresh' },
        ],
      },
      {
        id: 'settings',
        label: this.translationService.t('cards.tree_view.node_settings'),
        icon: 'settings',
        children: [
          { id: 'settings-theme', label: this.translationService.t('cards.tree_view.node_settings_theme'), icon: 'sparkles' },
          { id: 'settings-rpc', label: this.translationService.t('cards.tree_view.node_settings_rpc'), icon: 'globe', disabled: true },
        ],
      },
    ];
  });

  public readonly folderNodes: readonly TreeNode[] = [
    {
      id: 'src',
      label: 'src/app',
      icon: 'layers',
      children: [
        {
          id: 'core',
          label: 'core',
          icon: 'shield',
          children: [
            { id: 'i18n', label: 'i18n (vi.ts / en.ts)', icon: 'globe' },
            { id: 'services', label: 'services', icon: 'server' },
          ],
        },
        {
          id: 'shared',
          label: 'shared/components',
          icon: 'grid',
          badge: '50+',
          children: [
            { id: 'tree-view', label: 'tree-view', icon: 'file-code' },
            { id: 'speed-dial', label: 'speed-dial', icon: 'file-code' },
            { id: 'carousel', label: 'carousel', icon: 'file-code' },
          ],
        },
        { id: 'home-component', label: 'features/home', icon: 'home' },
      ],
    },
  ];
}
