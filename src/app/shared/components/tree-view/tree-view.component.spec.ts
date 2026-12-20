import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TreeViewComponent, TreeNode } from './tree-view.component';

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;

  const nodes: TreeNode[] = [
    {
      id: 'root',
      label: 'Admin',
      children: [
        { id: 'read', label: 'Read Users' },
        { id: 'write', label: 'Write Users' },
      ],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TreeViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('nodes', nodes);
    fixture.componentRef.setInput('checkable', true);
    fixture.componentRef.setInput('expandedIds', ['root']);
    fixture.detectChanges();
  });

  it('computes parent checked and indeterminate states accurately', () => {
    fixture.componentRef.setInput('checkedIds', ['read']);
    fixture.detectChanges();

    expect(component.isIndeterminate(nodes[0])).toBe(true);
    expect(component.isChecked(nodes[0])).toBe(false);

    component.onCheckToggle(nodes[0], true);
    fixture.detectChanges();

    expect(component.isChecked(nodes[0])).toBe(true);
    expect(component.isIndeterminate(nodes[0])).toBe(false);
    expect(component.checkedIds.sort()).toEqual(['read', 'write']);
  });

  it('filters nodes and auto-expands matching ancestor paths', () => {
    fixture.componentRef.setInput('expandedIds', []);
    fixture.detectChanges();
    expect(component.visibleRows().length).toBe(1);

    component.onSearchChange('write');
    fixture.detectChanges();
    expect(component.visibleRows().map((r) => r.node.id)).toEqual(['root', 'write']);
  });

  it('supports expandAll and collapseAll helpers', () => {
    component.collapseAll();
    expect(component.expandedIds).toEqual([]);

    component.expandAll();
    expect(component.expandedIds).toEqual(['root']);
  });
});
