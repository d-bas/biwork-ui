import { useMemo, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import {
  filterTreeNodes,
  getTreeClasses,
  getTreeNodeCheckState,
  toggleTreeNodeSelection,
  type TreeNode,
  type TreeSelectionMode,
} from '@biwork/core';
import { Badge } from '../badge/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { InputField } from '../input-field/index.js';

export interface TreeProps<T = unknown> extends Omit<ComponentPropsWithRef<'div'>, 'onSelect'> {
  nodes: ReadonlyArray<TreeNode<T>>;
  selectionMode?: TreeSelectionMode;
  /** Controlled selected ID (for `selectionMode="single"`). */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (node: TreeNode<T>) => void;
  /** Controlled selected IDs (for `selectionMode="multiple"`). */
  selectedIds?: ReadonlyArray<string>;
  defaultSelectedIds?: ReadonlyArray<string>;
  onSelectedIdsChange?: (ids: string[]) => void;
  /** Controlled expanded branch IDs. */
  expandedIds?: ReadonlyArray<string>;
  defaultExpandedIds?: ReadonlyArray<string>;
  onExpandedIdsChange?: (ids: string[]) => void;
  /** Draws vertical guide lines along nested branches (default `true`). */
  showLines?: boolean;
  /** Shows a search input that filters branches and auto-expands matches. */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Custom icon renderer per node. */
  renderIcon?: (node: TreeNode<T>, expanded: boolean) => ReactNode;
  /** Custom trailing content renderer per node. */
  renderEnd?: (node: TreeNode<T>) => ReactNode;
}

export function Tree<T = unknown>({
  nodes,
  selectionMode = 'single',
  selectedId,
  defaultSelectedId = null,
  onSelect,
  selectedIds,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  showLines = true,
  searchable = false,
  searchPlaceholder = 'Search tree...',
  emptyText = 'No matching items',
  renderIcon,
  renderEnd,
  className,
  ...rest
}: TreeProps<T>) {
  const [query, setQuery] = useState('');

  const isSingleControlled = selectedId !== undefined;
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(defaultSelectedId);
  const currentSelectedId = isSingleControlled ? selectedId : internalSelectedId;

  const isMultiControlled = selectedIds !== undefined;
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>(() => [...defaultSelectedIds]);
  const currentSelectedIds = isMultiControlled ? selectedIds : internalSelectedIds;
  const selectedSet = useMemo(() => new Set(currentSelectedIds), [currentSelectedIds]);

  const isExpandedControlled = expandedIds !== undefined;
  const [internalExpandedIds, setInternalExpandedIds] = useState<string[]>(() => [...defaultExpandedIds]);
  const baseExpandedIds = isExpandedControlled ? expandedIds : internalExpandedIds;

  const filtered = useMemo(() => filterTreeNodes(nodes, query), [nodes, query]);
  const expandedSet = useMemo(() => {
    const s = new Set(baseExpandedIds);
    for (const id of filtered.expandedIds) s.add(id);
    return s;
  }, [baseExpandedIds, filtered.expandedIds]);

  const toggleExpand = (id: string) => {
    const next = new Set(baseExpandedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    const arr = Array.from(next);
    if (!isExpandedControlled) setInternalExpandedIds(arr);
    onExpandedIdsChange?.(arr);
  };

  const handleRowClick = (node: TreeNode<T>) => {
    if (node.disabled) return;
    if (selectionMode === 'single') {
      if (!isSingleControlled) setInternalSelectedId(node.id);
      onSelect?.(node);
    } else if (selectionMode === 'multiple') {
      const next = toggleTreeNodeSelection(node, currentSelectedIds);
      if (!isMultiControlled) setInternalSelectedIds(next);
      onSelectedIdsChange?.(next);
    } else if (node.children && node.children.length > 0) {
      toggleExpand(node.id);
    }
  };

  const handleCheckboxChange = (node: TreeNode<T>) => {
    if (node.disabled) return;
    const next = toggleTreeNodeSelection(node, currentSelectedIds);
    if (!isMultiControlled) setInternalSelectedIds(next);
    onSelectedIdsChange?.(next);
  };

  const renderNode = (node: TreeNode<T>) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expandedSet.has(node.id);
    const isSelected = selectionMode === 'single' && currentSelectedId === node.id;
    const checkState = selectionMode === 'multiple' ? getTreeNodeCheckState(node, selectedSet) : 'unchecked';

    return (
      <li key={node.id} role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined} aria-selected={isSelected || undefined} className="bw-tree__item">
        <div
          className="bw-tree__row"
          tabIndex={node.disabled ? -1 : 0}
          data-selected={isSelected ? 'true' : undefined}
          data-disabled={node.disabled ? 'true' : undefined}
          onClick={() => handleRowClick(node)}
          onKeyDown={(e) => {
            if (node.disabled) return;
            if (e.key === 'ArrowRight' && hasChildren && !isExpanded) {
              e.preventDefault();
              toggleExpand(node.id);
            } else if (e.key === 'ArrowLeft' && hasChildren && isExpanded) {
              e.preventDefault();
              toggleExpand(node.id);
            } else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleRowClick(node);
            }
          }}
        >
          {hasChildren ? (
            <button
              type="button"
              className="bw-tree__toggle"
              aria-label={isExpanded ? 'Collapse' : 'Expand'}
              data-expanded={isExpanded ? 'true' : undefined}
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node.id);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <span className="bw-tree__spacer" aria-hidden="true" />
          )}

          {selectionMode === 'multiple' && (
            <span className="bw-tree__checkbox" onClick={(e) => e.stopPropagation()}>
              <CheckboxField
                size="sm"
                checked={checkState === 'checked'}
                indeterminate={checkState === 'indeterminate'}
                disabled={node.disabled}
                onChange={() => handleCheckboxChange(node)}
              />
            </span>
          )}

          {renderIcon && (
            <span className="bw-tree__icon" aria-hidden="true">
              {renderIcon(node, isExpanded)}
            </span>
          )}

          <span className="bw-tree__content">
            <span className="bw-tree__label">{node.label}</span>
            {node.description && <span className="bw-tree__description">{node.description}</span>}
          </span>

          {(node.badge || renderEnd) && (
            <span className="bw-tree__end" onClick={(e) => e.stopPropagation()}>
              {node.badge && (
                <Badge size="sm" color="neutral">
                  {node.badge}
                </Badge>
              )}
              {renderEnd?.(node)}
            </span>
          )}
        </div>

        {hasChildren && (
          <div className="bw-tree__children" data-expanded={isExpanded ? 'true' : undefined} aria-hidden={!isExpanded}>
            <div className="bw-tree__children-inner">
              <ul role="group" className="bw-tree__children-list">
                {node.children!.map(renderNode)}
              </ul>
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <div {...rest} className={getTreeClasses(className)} data-lines={showLines ? 'true' : undefined}>
      {searchable && (
        <div className="bw-tree__search">
          <InputField
            size="sm"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {filtered.nodes.length === 0 ? (
        <div className="bw-tree__empty">{emptyText}</div>
      ) : (
        <ul role="tree" className="bw-tree__list">
          {filtered.nodes.map(renderNode)}
        </ul>
      )}
    </div>
  );
}
