import { cn } from '../../utils/index.js';

export type TreeSelectionMode = 'none' | 'single' | 'multiple';

export interface TreeNode<T = unknown> {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
  /** Optional icon identifier (Angular) or custom node metadata. */
  icon?: string;
  badge?: string;
  data?: T;
  children?: ReadonlyArray<TreeNode<T>>;
}

export type TreeCheckState = 'checked' | 'unchecked' | 'indeterminate';

export function getTreeClasses(extraClass?: string): string {
  return cn('bw-tree', extraClass);
}

/** Collects IDs of a node and all its enabled descendants. */
export function collectEnabledBranchIds<T>(node: TreeNode<T>): string[] {
  const ids: string[] = [];
  if (!node.disabled) {
    ids.push(node.id);
  }
  if (node.children) {
    for (const child of node.children) {
      ids.push(...collectEnabledBranchIds(child));
    }
  }
  return ids;
}

/** Computes checkbox state (`checked | unchecked | indeterminate`) for a node in multi-select mode. */
export function getTreeNodeCheckState<T>(
  node: TreeNode<T>,
  selectedSet: ReadonlySet<string>,
): TreeCheckState {
  if (!node.children || node.children.length === 0) {
    return selectedSet.has(node.id) ? 'checked' : 'unchecked';
  }
  let checkedCount = 0;
  let totalCount = 0;
  let hasIndeterminate = false;

  for (const child of node.children) {
    if (child.disabled) continue;
    totalCount += 1;
    const state = getTreeNodeCheckState(child, selectedSet);
    if (state === 'checked') checkedCount += 1;
    else if (state === 'indeterminate') hasIndeterminate = true;
  }

  if (totalCount === 0) {
    return selectedSet.has(node.id) ? 'checked' : 'unchecked';
  }
  if (checkedCount === totalCount) return 'checked';
  if (checkedCount > 0 || hasIndeterminate) return 'indeterminate';
  return 'unchecked';
}

/** Toggles a node and all its enabled descendants in multi-select mode. */
export function toggleTreeNodeSelection<T>(
  node: TreeNode<T>,
  selectedIds: ReadonlyArray<string>,
): string[] {
  const set = new Set(selectedIds);
  const currentState = getTreeNodeCheckState(node, set);
  const branchIds = collectEnabledBranchIds(node);

  if (currentState === 'checked') {
    for (const id of branchIds) set.delete(id);
  } else {
    for (const id of branchIds) set.add(id);
  }
  return Array.from(set);
}

/** Filters tree nodes by query while keeping ancestor paths and returning auto-expanded branch IDs. */
export function filterTreeNodes<T>(
  nodes: ReadonlyArray<TreeNode<T>>,
  query: string,
): { nodes: TreeNode<T>[]; expandedIds: string[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { nodes: [...nodes], expandedIds: [] };

  const expandedIds: string[] = [];

  const filterList = (list: ReadonlyArray<TreeNode<T>>): TreeNode<T>[] => {
    const out: TreeNode<T>[] = [];
    for (const node of list) {
      const selfMatches =
        node.label.toLowerCase().includes(q) ||
        Boolean(node.description?.toLowerCase().includes(q));
      const filteredChildren = node.children ? filterList(node.children) : [];

      if (selfMatches || filteredChildren.length > 0) {
        if (filteredChildren.length > 0) {
          expandedIds.push(node.id);
        }
        out.push({
          ...node,
          children: filteredChildren.length > 0 ? filteredChildren : node.children,
        });
      }
    }
    return out;
  };

  return { nodes: filterList(nodes), expandedIds };
}
