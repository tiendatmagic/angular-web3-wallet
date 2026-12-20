import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';
import { CustomCheckboxComponent } from '../custom-checkbox/custom-checkbox.component';
import { CustomSearchInputComponent } from '../custom-search-input/custom-search-input.component';
import { TranslationService } from '@core/services/translation.service';

export interface TreeNode {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly badge?: string;
  readonly disabled?: boolean;
  readonly children?: readonly TreeNode[];
}

export interface FlattenedTreeNode {
  readonly node: TreeNode;
  readonly level: number;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
  readonly matched: boolean;
}

@Component({
  selector: 'app-tree-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    IconComponent,
    BadgeComponent,
    CustomCheckboxComponent,
    CustomSearchInputComponent,
  ],
  templateUrl: './tree-view.component.html',
  host: {
    class: 'block w-full',
  },
})
export class TreeViewComponent {
  private readonly translationService = inject(TranslationService);

  private readonly nodesSignal = signal<readonly TreeNode[]>([]);
  private readonly expandedIdsSignal = signal<ReadonlySet<string>>(new Set());
  private readonly checkedIdsSignal = signal<ReadonlySet<string>>(new Set());
  private readonly selectedIdSignal = signal<string | null>(null);
  private readonly searchQuerySignal = signal<string>('');

  @Input() checkable = false;
  @Input() selectable = true;
  @Input() searchable = false;
  @Input() searchPlaceholder = '';
  @Input() showIcons = true;
  @Input() indentPx = 22;

  @Input() set nodes(val: readonly TreeNode[] | null | undefined) {
    this.nodesSignal.set(Array.isArray(val) ? val : []);
  }
  get nodes(): readonly TreeNode[] {
    return this.nodesSignal();
  }

  @Input() set expandedIds(val: readonly string[] | null | undefined) {
    this.expandedIdsSignal.set(new Set(Array.isArray(val) ? val : []));
  }
  get expandedIds(): string[] {
    return Array.from(this.expandedIdsSignal());
  }

  @Input() set checkedIds(val: readonly string[] | null | undefined) {
    this.checkedIdsSignal.set(new Set(Array.isArray(val) ? val : []));
  }
  get checkedIds(): string[] {
    return Array.from(this.checkedIdsSignal());
  }

  @Input() set selectedId(val: string | null | undefined) {
    this.selectedIdSignal.set(val ?? null);
  }
  get selectedId(): string | null {
    return this.selectedIdSignal();
  }

  @Output() checkedIdsChange = new EventEmitter<string[]>();
  @Output() selectedIdChange = new EventEmitter<string>();
  @Output() expandedIdsChange = new EventEmitter<string[]>();
  @Output() nodeClick = new EventEmitter<TreeNode>();

  public readonly searchQuery = this.searchQuerySignal.asReadonly();

  public readonly emptyText = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.tree_view.empty_text');
  });
  public readonly expandAria = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.tree_view.expand_aria');
  });
  public readonly collapseAria = computed(() => {
    this.translationService.currentLang();
    return this.translationService.t('cards.tree_view.collapse_aria');
  });

  public readonly visibleRows = computed<readonly FlattenedTreeNode[]>(() => {
    const query = this.searchQuerySignal().trim().toLowerCase();
    const expanded = this.expandedIdsSignal();
    const rows: FlattenedTreeNode[] = [];

    const visit = (node: TreeNode, level: number): boolean => {
      const children = node.children ?? [];
      const hasChildren = children.length > 0;
      const selfMatches = !query || node.label.toLowerCase().includes(query);

      const childRows: FlattenedTreeNode[] = [];
      let descendantMatches = false;

      if (query && hasChildren) {
        for (const child of children) {
          const snapshot = rows.length;
          if (visit(child, level + 1)) {
            descendantMatches = true;
          }
          childRows.push(...rows.splice(snapshot));
        }
      }

      if (query && !selfMatches && !descendantMatches) {
        return false;
      }

      const isExpanded = query ? hasChildren && descendantMatches : expanded.has(node.id);
      rows.push({
        node,
        level,
        hasChildren,
        expanded: isExpanded,
        matched: Boolean(query && selfMatches),
      });

      if (query) {
        rows.push(...childRows);
      } else if (hasChildren && isExpanded) {
        for (const child of children) {
          visit(child, level + 1);
        }
      }

      return selfMatches || descendantMatches;
    };

    for (const root of this.nodesSignal()) {
      visit(root, 0);
    }

    return rows;
  });

  public onSearchChange(value: string): void {
    this.searchQuerySignal.set(value || '');
  }

  public toggleExpand(node: TreeNode, event?: Event): void {
    event?.stopPropagation();
    if (!node.children?.length) return;
    const next = new Set(this.expandedIdsSignal());
    if (next.has(node.id)) {
      next.delete(node.id);
    } else {
      next.add(node.id);
    }
    this.expandedIdsSignal.set(next);
    this.expandedIdsChange.emit(Array.from(next));
  }

  public expandAll(): void {
    const all = new Set<string>();
    const collect = (list: readonly TreeNode[]) => {
      for (const node of list) {
        if (node.children?.length) {
          all.add(node.id);
          collect(node.children);
        }
      }
    };
    collect(this.nodesSignal());
    this.expandedIdsSignal.set(all);
    this.expandedIdsChange.emit(Array.from(all));
  }

  public collapseAll(): void {
    this.expandedIdsSignal.set(new Set());
    this.expandedIdsChange.emit([]);
  }

  public onRowClick(node: TreeNode): void {
    if (node.disabled) return;
    if (this.selectable) {
      this.selectedIdSignal.set(node.id);
      this.selectedIdChange.emit(node.id);
    }
    this.nodeClick.emit(node);
  }

  public isSelected(node: TreeNode): boolean {
    return this.selectable && this.selectedIdSignal() === node.id;
  }

  public isChecked(node: TreeNode): boolean {
    if (!node.children?.length) {
      return this.checkedIdsSignal().has(node.id);
    }
    const leaves = this.collectLeafIds(node);
    if (leaves.length === 0) return this.checkedIdsSignal().has(node.id);
    const checked = this.checkedIdsSignal();
    return leaves.every((id) => checked.has(id));
  }

  public isIndeterminate(node: TreeNode): boolean {
    if (!node.children?.length) return false;
    const leaves = this.collectLeafIds(node);
    if (leaves.length === 0) return false;
    const checked = this.checkedIdsSignal();
    const checkedCount = leaves.filter((id) => checked.has(id)).length;
    return checkedCount > 0 && checkedCount < leaves.length;
  }

  public onCheckToggle(node: TreeNode, nextChecked: boolean): void {
    if (node.disabled) return;
    const next = new Set(this.checkedIdsSignal());
    const targetIds = this.collectSubtreeEditableIds(node);

    for (const id of targetIds) {
      if (nextChecked) {
        next.add(id);
      } else {
        next.delete(id);
      }
    }

    this.checkedIdsSignal.set(next);
    this.checkedIdsChange.emit(Array.from(next));
  }

  public getNodeIcon(row: FlattenedTreeNode): string {
    if (row.node.icon) return row.node.icon;
    return row.hasChildren ? 'layers' : 'file-text';
  }

  private collectLeafIds(node: TreeNode): string[] {
    if (!node.children?.length) {
      return node.disabled ? [] : [node.id];
    }
    const result: string[] = [];
    for (const child of node.children) {
      result.push(...this.collectLeafIds(child));
    }
    return result;
  }

  private collectSubtreeEditableIds(node: TreeNode): string[] {
    if (node.disabled) return [];
    const ids: string[] = [];
    if (!node.children?.length) {
      ids.push(node.id);
      return ids;
    }
    for (const child of node.children) {
      ids.push(...this.collectSubtreeEditableIds(child));
    }
    return ids;
  }
}
