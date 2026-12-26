import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import {
  filterTreeNodes,
  getTreeClasses,
  getTreeNodeCheckState,
  toggleTreeNodeSelection,
  type TreeNode,
  type TreeSelectionMode,
} from '@biwork/core';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';

@Component({
  selector: 'bw-tree',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    BwBadgeComponent,
    BwCheckboxFieldComponent,
    BwIconComponent,
    BwInputFieldComponent,
  ],
  template: `
    <div [class]="treeClass()" [attr.data-lines]="showLines() ? 'true' : null">
      @if (searchable()) {
        <div class="bw-tree__search">
          <bw-input-field
            size="sm"
            [placeholder]="searchPlaceholder()"
            [value]="query()"
            (valueChange)="query.set($event)"
          />
        </div>
      }

      @if (filtered().nodes.length === 0) {
        <div class="bw-tree__empty">{{ emptyText() }}</div>
      } @else {
        <ul role="tree" class="bw-tree__list">
          @for (node of filtered().nodes; track node.id) {
            <ng-container
              [ngTemplateOutlet]="nodeTpl"
              [ngTemplateOutletContext]="{ $implicit: node }"
            />
          }
        </ul>
      }
    </div>

    <ng-template #nodeTpl let-node>
      <li
        role="treeitem"
        [attr.aria-expanded]="node.children?.length ? isExpanded(node.id) : null"
        [attr.aria-selected]="isSingleSelected(node.id) ? 'true' : null"
        class="bw-tree__item"
      >
        <div
          class="bw-tree__row"
          [attr.tabindex]="node.disabled ? -1 : 0"
          [attr.data-selected]="isSingleSelected(node.id) ? 'true' : null"
          [attr.data-disabled]="node.disabled ? 'true' : null"
          (click)="onRowClick(node)"
          (keydown)="onRowKeyDown($event, node)"
        >
          @if (node.children?.length) {
            <button
              type="button"
              class="bw-tree__toggle"
              [attr.aria-label]="isExpanded(node.id) ? 'Collapse' : 'Expand'"
              [attr.data-expanded]="isExpanded(node.id) ? 'true' : null"
              (click)="onToggleClick($event, node.id)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          } @else {
            <span class="bw-tree__spacer" aria-hidden="true"></span>
          }

          @if (selectionMode() === 'multiple') {
            <span class="bw-tree__checkbox" (click)="$event.stopPropagation()">
              <bw-checkbox-field
                size="sm"
                [checked]="getCheckState(node) === 'checked'"
                [indeterminate]="getCheckState(node) === 'indeterminate'"
                [disabled]="!!node.disabled"
                (checkedChange)="toggleMulti(node)"
              />
            </span>
          }

          @if (node.icon) {
            <span class="bw-tree__icon" aria-hidden="true">
              <bw-icon [name]="node.icon" />
            </span>
          }

          <span class="bw-tree__content">
            <span class="bw-tree__label">{{ node.label }}</span>
            @if (node.description) {
              <span class="bw-tree__description">{{ node.description }}</span>
            }
          </span>

          @if (node.badge) {
            <span class="bw-tree__end" (click)="$event.stopPropagation()">
              <bw-badge size="sm" color="neutral">{{ node.badge }}</bw-badge>
            </span>
          }
        </div>

        @if (node.children?.length) {
          <div
            class="bw-tree__children"
            [attr.data-expanded]="isExpanded(node.id) ? 'true' : null"
            [attr.aria-hidden]="!isExpanded(node.id)"
          >
            <div class="bw-tree__children-inner">
              <ul role="group" class="bw-tree__children-list">
                @for (child of node.children; track child.id) {
                  <ng-container
                    [ngTemplateOutlet]="nodeTpl"
                    [ngTemplateOutletContext]="{ $implicit: child }"
                  />
                }
              </ul>
            </div>
          </div>
        }
      </li>
    </ng-template>
  `,
})
export class BwTreeComponent<T = unknown> {
  readonly nodes = input<ReadonlyArray<TreeNode<T>>>([]);
  readonly selectionMode = input<TreeSelectionMode>('single');
  readonly selectedId = model<string | null>(null);
  readonly selectedIds = model<string[]>([]);
  readonly expandedIds = model<string[]>([]);
  readonly showLines = input(true);
  readonly searchable = input(false);
  readonly searchPlaceholder = input('Search tree...');
  readonly emptyText = input('No matching items');
  readonly className = input('');

  readonly nodeSelect = output<TreeNode<T>>();

  protected readonly query = signal('');
  protected readonly treeClass = computed(() => getTreeClasses(this.className()));
  protected readonly filtered = computed(() => filterTreeNodes(this.nodes(), this.query()));
  private readonly selectedSet = computed(() => new Set(this.selectedIds()));
  private readonly expandedSet = computed(() => {
    const s = new Set(this.expandedIds());
    for (const id of this.filtered().expandedIds) s.add(id);
    return s;
  });

  protected isExpanded(id: string): boolean {
    return this.expandedSet().has(id);
  }

  protected isSingleSelected(id: string): boolean {
    return this.selectionMode() === 'single' && this.selectedId() === id;
  }

  protected getCheckState(node: TreeNode<T>) {
    return getTreeNodeCheckState(node, this.selectedSet());
  }

  protected toggleExpand(id: string): void {
    const next = new Set(this.expandedIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.expandedIds.set(Array.from(next));
  }

  protected onToggleClick(event: MouseEvent, id: string): void {
    event.stopPropagation();
    this.toggleExpand(id);
  }

  protected toggleMulti(node: TreeNode<T>): void {
    if (node.disabled) return;
    this.selectedIds.set(toggleTreeNodeSelection(node, this.selectedIds()));
  }

  protected onRowClick(node: TreeNode<T>): void {
    if (node.disabled) return;
    const mode = this.selectionMode();
    if (mode === 'single') {
      this.selectedId.set(node.id);
      this.nodeSelect.emit(node);
    } else if (mode === 'multiple') {
      this.toggleMulti(node);
    } else if (node.children?.length) {
      this.toggleExpand(node.id);
    }
  }

  protected onRowKeyDown(event: KeyboardEvent, node: TreeNode<T>): void {
    if (node.disabled) return;
    const hasChildren = Boolean(node.children?.length);
    const expanded = this.isExpanded(node.id);
    if (event.key === 'ArrowRight' && hasChildren && !expanded) {
      event.preventDefault();
      this.toggleExpand(node.id);
    } else if (event.key === 'ArrowLeft' && hasChildren && expanded) {
      event.preventDefault();
      this.toggleExpand(node.id);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onRowClick(node);
    }
  }
}
