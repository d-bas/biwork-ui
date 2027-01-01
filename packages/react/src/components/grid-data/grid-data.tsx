import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type UIEvent,
} from 'react';
import {
  GRID_DEFAULT_COL_WIDTH,
  GRID_DEFAULT_MIN_WIDTH,
  GRID_EXPAND_COL_WIDTH,
  GRID_SELECT_COL_WIDTH,
  applyGridFilters,
  applyGridSort,
  computeGridStickyOffsets,
  computeGridSummary,
  computeVirtualWindow,
  formatGridFilterChip,
  getGridCellValue,
  getGridDataClasses,
  isRtlElement,
  shouldLoadMore,
  toggleGridSort,
  type GridColumnBase,
  type GridDataSource,
  type GridFilterValue,
  type GridSortState,
} from '@biwork/core';
import { ActionBar } from '../action-bar/index.js';
import { Button } from '../button/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { Chip } from '../chip/index.js';
import { EmptyState } from '../empty-state/index.js';
import { InputField } from '../input-field/index.js';
import { Loading } from '../loading/index.js';
import { Popover } from '../popover/index.js';
import { GridFilterPopover } from './grid-filter-popover.js';

export interface GridColumn<T> extends GridColumnBase<T> {
  renderCell?: (value: unknown, row: T, rowIndex: number) => ReactNode;
}

export interface GridDataProps<T> {
  columns: ReadonlyArray<GridColumn<T>>;
  rows?: ReadonlyArray<T>;
  getRowKey: (row: T, index: number) => string | number;
  /** Optional REST API or GraphQL `GridDataSource` (enables server-side query & infinite load). */
  dataSource?: GridDataSource<T>;
  pageSize?: number;
  /** Shows global search box in toolbar (default `true`). */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Shows active filter chip bar above table (default `true`). */
  showFilterBar?: boolean;
  /** Shows Columns visibility & ordering popover (default `true`). */
  showColumnEditor?: boolean;
  /** Enables row selection with checkboxes + `ActionBar` (default `false`). */
  selectable?: boolean;
  selectedKeys?: ReadonlyArray<string | number>;
  defaultSelectedKeys?: ReadonlyArray<string | number>;
  onSelectedKeysChange?: (keys: Array<string | number>) => void;
  selectionActions?: (selectedKeys: ReadonlyArray<string | number>, selectedRows: T[]) => ReactNode;
  /** Enables collapsible rows for custom content or nested tables. */
  expandable?: boolean;
  expandedKeys?: ReadonlyArray<string | number>;
  onExpandedKeysChange?: (keys: Array<string | number>) => void;
  renderExpandedRow?: (row: T) => ReactNode;
  /** Enables multi-column sorting when holding Shift (default `true`). */
  multiSort?: boolean;
  /** Called when an inline-editable cell is committed. */
  onCellEdit?: (row: T, columnKey: string, nextValue: unknown) => void;
  /** Enables row virtualization for large datasets. */
  virtualized?: boolean;
  rowHeight?: number;
  height?: number | string;
  overscan?: number;
  hasMore?: boolean;
  loading?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  /** Renders sticky summary/totals footer row. */
  showSummary?: boolean;
  /** Custom empty state title/description or full node. */
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyState?: ReactNode;
  /** Custom toolbar content placed at the right side. */
  toolbarEnd?: ReactNode;
  className?: string;
}

export function GridData<T>({
  columns,
  rows = [],
  getRowKey,
  dataSource,
  pageSize = 40,
  searchable = true,
  searchPlaceholder = 'Search records...',
  showFilterBar = true,
  showColumnEditor = true,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectedKeysChange,
  selectionActions,
  expandable = false,
  expandedKeys,
  onExpandedKeysChange,
  renderExpandedRow,
  multiSort = true,
  onCellEdit,
  virtualized = false,
  rowHeight = 28,
  height = 420,
  overscan = 5,
  hasMore = false,
  loading = false,
  loadingMore = false,
  onLoadMore,
  showSummary = false,
  emptyTitle = 'No data available',
  emptyDescription = 'Try adjusting your search or filters to see matching records.',
  emptyState,
  toolbarEnd,
  className,
}: GridDataProps<T>) {
  const viewportRef = useRef<HTMLDivElement>(null);

  // Column ordering, visibility & widths
  const [columnOrder, setColumnOrder] = useState<string[]>(() => columns.map((c) => c.key));
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.hidden).map((c) => c.key)),
  );
  const [colWidths, setColWidths] = useState<Record<string, number>>({});
  const [resizingKey, setResizingKey] = useState<string | null>(null);

  useEffect(() => {
    setColumnOrder((prev) => {
      const existing = prev.filter((k) => columns.some((c) => c.key === k));
      const added = columns.filter((c) => !existing.includes(c.key)).map((c) => c.key);
      return added.length > 0 || existing.length !== prev.length ? [...existing, ...added] : prev;
    });
  }, [columns]);

  const orderedColumns = useMemo(() => {
    const map = new Map(columns.map((c) => [c.key, c]));
    return columnOrder.map((k) => map.get(k)).filter((c): c is GridColumn<T> => Boolean(c));
  }, [columns, columnOrder]);

  const visibleColumns = useMemo(
    () => orderedColumns.filter((c) => !hiddenCols.has(c.key)),
    [orderedColumns, hiddenCols],
  );

  // Search, sort, filters
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<GridSortState[]>([]);
  const [filters, setFilters] = useState<GridFilterValue[]>([]);

  // Selection & expansion
  const [internalSelected, setInternalSelected] = useState<Array<string | number>>([
    ...defaultSelectedKeys,
  ]);
  const [internalExpanded, setInternalExpanded] = useState<Array<string | number>>([]);

  const currentSelected = selectedKeys ?? internalSelected;
  const currentExpanded = expandedKeys ?? internalExpanded;
  const selectedSet = useMemo(() => new Set(currentSelected), [currentSelected]);
  const expandedSet = useMemo(() => new Set(currentExpanded), [currentExpanded]);

  const updateSelected = (next: Array<string | number>) => {
    if (selectedKeys === undefined) setInternalSelected(next);
    onSelectedKeysChange?.(next);
  };

  const updateExpanded = (next: Array<string | number>) => {
    if (expandedKeys === undefined) setInternalExpanded(next);
    onExpandedKeysChange?.(next);
  };

  // Remote dataSource state (REST / GraphQL)
  const [remoteRows, setRemoteRows] = useState<T[]>([]);
  const [remoteTotal, setRemoteTotal] = useState<number | undefined>(undefined);
  const [remoteHasMore, setRemoteHasMore] = useState(false);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteLoadingMore, setRemoteLoadingMore] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [remotePage, setRemotePage] = useState(1);

  useEffect(() => {
    if (!dataSource) return;
    const controller = new AbortController();
    setRemoteLoading(true);
    setRemoteError(null);
    setRemotePage(1);

    dataSource(
      { page: 1, pageSize, offset: 0, limit: pageSize, sort, filters, search },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setRemoteRows([...res.rows]);
        setRemoteTotal(res.totalCount);
        setRemoteHasMore(res.hasMore);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setRemoteError(err instanceof Error ? err.message : 'Failed to load data');
      })
      .finally(() => {
        if (!controller.signal.aborted) setRemoteLoading(false);
      });

    return () => controller.abort();
  }, [dataSource, pageSize, sort, filters, search]);

  const handleLoadMoreInternal = () => {
    if (dataSource) {
      if (remoteLoading || remoteLoadingMore || !remoteHasMore) return;
      const nextPage = remotePage + 1;
      const offset = remoteRows.length;
      setRemoteLoadingMore(true);
      dataSource({ page: nextPage, pageSize, offset, limit: pageSize, sort, filters, search })
        .then((res) => {
          setRemoteRows((prev) => [...prev, ...res.rows]);
          setRemoteTotal(res.totalCount);
          setRemoteHasMore(res.hasMore);
          setRemotePage(nextPage);
        })
        .catch((err: unknown) => {
          setRemoteError(err instanceof Error ? err.message : 'Failed to load more data');
        })
        .finally(() => setRemoteLoadingMore(false));
    } else if (hasMore && !loadingMore && onLoadMore) {
      onLoadMore();
    }
  };

  // Processed rows
  const processedRows = useMemo(() => {
    if (dataSource) return remoteRows;
    const filtered = applyGridFilters(rows, columns, filters, search);
    return applyGridSort(filtered, columns, sort);
  }, [dataSource, remoteRows, rows, columns, filters, search, sort]);

  // Inline editing
  const [editingCell, setEditingCell] = useState<{
    rowKey: string | number;
    colKey: string;
    draft: string;
  } | null>(null);

  const commitEdit = (row: T, col: GridColumn<T>) => {
    if (!editingCell) return;
    let nextValue: unknown = editingCell.draft;
    if (col.editorType === 'number') {
      const n = Number(editingCell.draft);
      nextValue = Number.isFinite(n) ? n : 0;
    } else if (col.editorType === 'boolean') {
      nextValue = editingCell.draft === 'true';
    }
    setEditingCell(null);
    onCellEdit?.(row, col.key, nextValue);
  };

  // Sticky column offsets
  const stickyOffsets = useMemo(
    () =>
      computeGridStickyOffsets(visibleColumns, colWidths, {
        showSelect: selectable,
        showExpand: expandable,
      }),
    [visibleColumns, colWidths, selectable, expandable],
  );

  // Virtualization window
  const [scrollTop, setScrollTop] = useState(0);
  const numericHeight = typeof height === 'number' ? height : 420;
  const win = useMemo(() => {
    if (!virtualized) {
      return {
        startIndex: 0,
        endIndex: processedRows.length,
        paddingTop: 0,
        paddingBottom: 0,
      };
    }
    const v = computeVirtualWindow({
      totalCount: processedRows.length,
      itemHeight: rowHeight,
      viewportHeight: numericHeight,
      scrollTop,
      overscan,
    });
    return {
      startIndex: v.startIndex,
      endIndex: v.endIndex,
      paddingTop: v.offsetTop,
      paddingBottom: Math.max(
        0,
        v.totalHeight - v.offsetTop - (v.endIndex - v.startIndex) * rowHeight,
      ),
    };
  }, [virtualized, processedRows.length, rowHeight, numericHeight, scrollTop, overscan]);

  const renderedRows = useMemo(
    () => processedRows.slice(win.startIndex, win.endIndex),
    [processedRows, win.startIndex, win.endIndex],
  );

  const isLoading = dataSource ? remoteLoading : loading;
  const isLoadingMore = dataSource ? remoteLoadingMore : loadingMore;
  const effectiveHasMore = dataSource ? remoteHasMore : hasMore;

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    if (virtualized) setScrollTop(el.scrollTop);
    if (
      shouldLoadMore({
        scrollTop: el.scrollTop,
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        threshold: 140,
        hasMore: effectiveHasMore,
        loading: isLoadingMore,
      })
    ) {
      handleLoadMoreInternal();
    }
  };

  // Column resizing
  const startResize = (event: ReactPointerEvent<HTMLDivElement>, col: GridColumn<T>) => {
    event.preventDefault();
    event.stopPropagation();
    const isRtl = isRtlElement(event.currentTarget);
    const startX = event.clientX;
    const startWidth = colWidths[col.key] ?? col.width ?? GRID_DEFAULT_COL_WIDTH;
    const minW = col.minWidth ?? GRID_DEFAULT_MIN_WIDTH;
    const maxW = col.maxWidth ?? 640;
    setResizingKey(col.key);

    const onMove = (moveEvent: PointerEvent) => {
      const delta = isRtl ? startX - moveEvent.clientX : moveEvent.clientX - startX;
      const next = Math.min(maxW, Math.max(minW, Math.round(startWidth + delta)));
      setColWidths((prev) => ({ ...prev, [col.key]: next }));
    };

    const onUp = () => {
      setResizingKey(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Filter helpers
  const setColumnFilter = (key: string, next: GridFilterValue | null) => {
    setFilters((prev) => {
      const without = prev.filter((f) => f.key !== key);
      return next ? [...without, next] : without;
    });
  };

  const clearAllFilters = () => {
    setFilters([]);
    setSearch('');
  };

  // Selection helpers
  const allVisibleKeys = useMemo(
    () => processedRows.map((row, idx) => getRowKey(row, idx)),
    [processedRows, getRowKey],
  );
  const selectedCountInView = allVisibleKeys.filter((k) => selectedSet.has(k)).length;
  const allSelected = allVisibleKeys.length > 0 && selectedCountInView === allVisibleKeys.length;
  const someSelected = selectedCountInView > 0 && !allSelected;

  const selectedRows = useMemo(
    () => processedRows.filter((row, idx) => selectedSet.has(getRowKey(row, idx))),
    [processedRows, selectedSet, getRowKey],
  );

  // Column visibility / reordering
  const toggleColumnVisibility = (key: string) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (visibleColumns.length > 1) {
        next.add(key);
      }
      return next;
    });
  };

  const moveColumn = (key: string, dir: -1 | 1) => {
    setColumnOrder((prev) => {
      const idx = prev.indexOf(key);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const resetColumns = () => {
    setColumnOrder(columns.map((c) => c.key));
    setHiddenCols(new Set(columns.filter((c) => c.hidden).map((c) => c.key)));
    setColWidths({});
  };

  const totalColSpan = visibleColumns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);

  const getStickyStyle = (key: string): CSSProperties | undefined => {
    const info = stickyOffsets[key];
    if (!info) return undefined;
    return info.side === 'left'
      ? { insetInlineStart: `${info.offset}px` }
      : { insetInlineEnd: `${info.offset}px` };
  };

  const hasActiveFilters = filters.length > 0 || search.trim().length > 0;
  const viewportStyle: CSSProperties = {
    maxHeight: typeof height === 'number' ? `${height}px` : height,
    '--bw-gd-row-h': `${rowHeight}px`,
  } as CSSProperties;

  return (
    <div className={getGridDataClasses(className)}>
      {/* Toolbar */}
      {(searchable || showColumnEditor || toolbarEnd) && (
        <div className="bw-grid-data__toolbar">
          <div className="bw-grid-data__toolbar-start">
            {searchable && (
              <div className="bw-grid-data__search">
                <InputField
                  size="sm"
                  placeholder={searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="bw-grid-data__toolbar-end">
            {showColumnEditor && (
              <Popover
                placement="bottom-end"
                padding="sm"
                width="16.5rem"
                ariaLabel="Edit columns"
                trigger={
                  <Button variant="secondary" size="sm">
                    Columns ({visibleColumns.length}/{columns.length})
                  </Button>
                }
              >
                <div className="bw-grid-data__popover-form">
                  <p className="bw-grid-data__popover-title">Visible &amp; ordered columns</p>
                  <div className="bw-grid-data__popover-options">
                    {orderedColumns.map((col, idx) => (
                      <div key={col.key} className="bw-grid-data__col-row">
                        <CheckboxField
                          size="sm"
                          label={col.title}
                          checked={!hiddenCols.has(col.key)}
                          onChange={() => toggleColumnVisibility(col.key)}
                        />
                        <div className="bw-grid-data__col-actions">
                          <button
                            type="button"
                            className="bw-grid-data__icon-btn"
                            disabled={idx === 0}
                            aria-label={`Move ${col.title} up`}
                            onClick={() => moveColumn(col.key, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="bw-grid-data__icon-btn"
                            disabled={idx === orderedColumns.length - 1}
                            aria-label={`Move ${col.title} down`}
                            onClick={() => moveColumn(col.key, 1)}
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bw-grid-data__popover-footer">
                    <Button variant="ghost" size="sm" onClick={resetColumns}>
                      Reset
                    </Button>
                  </div>
                </div>
              </Popover>
            )}
            {toolbarEnd}
          </div>
        </div>
      )}

      {/* Active Filter Chips Bar */}
      {showFilterBar && hasActiveFilters && (
        <div className="bw-grid-data__filter-bar" role="region" aria-label="Active filters">
          <span className="bw-grid-data__filter-bar-label">Filters:</span>
          {search.trim() && (
            <Chip size="sm" color="primary" variant="soft" onRemove={() => setSearch('')}>
              Search: {search.trim()}
            </Chip>
          )}
          {filters.map((filter) => {
            const col = columns.find((c) => c.key === filter.key);
            return (
              <Chip
                key={filter.key}
                size="sm"
                color="primary"
                variant="soft"
                onRemove={() => setColumnFilter(filter.key, null)}
              >
                {formatGridFilterChip(filter, col)}
              </Chip>
            );
          })}
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear all
          </Button>
        </div>
      )}

      {/* Bulk selection ActionBar */}
      {selectable && currentSelected.length > 0 && (
        <ActionBar selectedCount={currentSelected.length} onClear={() => updateSelected([])}>
          {selectionActions?.(currentSelected, selectedRows)}
        </ActionBar>
      )}

      {remoteError && (
        <div className="bw-grid-data__error" role="alert">
          {remoteError}
        </div>
      )}

      {/* Scrollable grid viewport */}
      <div
        ref={viewportRef}
        className="bw-grid-data__viewport"
        style={viewportStyle}
        onScroll={handleScroll}
      >
        <table className="bw-grid-data__table">
          <thead>
            <tr>
              {expandable && (
                <th
                  className="bw-grid-data__util-col"
                  data-sticky="left"
                  style={{ width: GRID_EXPAND_COL_WIDTH, insetInlineStart: 0 }}
                  aria-label="Expand row"
                />
              )}

              {selectable && (
                <th
                  className="bw-grid-data__util-col"
                  data-sticky="left"
                  style={{
                    width: GRID_SELECT_COL_WIDTH,
                    insetInlineStart: expandable ? GRID_EXPAND_COL_WIDTH : 0,
                  }}
                >
                  <div className="bw-grid-data__util-inner">
                    <CheckboxField
                      size="sm"
                      checked={allSelected}
                      indeterminate={someSelected}
                      aria-label="Select all rows"
                      onChange={(checked) => updateSelected(checked ? allVisibleKeys : [])}
                    />
                  </div>
                </th>
              )}

              {visibleColumns.map((col) => {
                const sortIdx = sort.findIndex((s) => s.key === col.key);
                const sortEntry = sortIdx >= 0 ? sort[sortIdx] : undefined;
                const activeFilter = filters.find((f) => f.key === col.key);
                const width = colWidths[col.key] ?? col.width ?? GRID_DEFAULT_COL_WIDTH;
                const stickyInfo = stickyOffsets[col.key];
                const isSortable = col.sortable !== false;
                const isFilterable = col.filterable !== false;
                const isResizable = col.resizable !== false;

                return (
                  <th
                    key={col.key}
                    data-align={col.align}
                    data-sticky={stickyInfo?.side}
                    data-sticky-edge={stickyInfo?.isEdge ? stickyInfo.side : undefined}
                    aria-sort={
                      sortEntry
                        ? sortEntry.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    style={{
                      width: `${width}px`,
                      minWidth: `${col.minWidth ?? GRID_DEFAULT_MIN_WIDTH}px`,
                      ...getStickyStyle(col.key),
                    }}
                  >
                    <div className="bw-grid-data__head-cell">
                      <button
                        type="button"
                        className="bw-grid-data__sort-btn"
                        data-align={col.align}
                        disabled={!isSortable}
                        onClick={(e) => {
                          if (!isSortable) return;
                          setSort((prev) => toggleGridSort(prev, col.key, multiSort && e.shiftKey));
                        }}
                      >
                        <span className="bw-grid-data__head-title">{col.title}</span>
                        {isSortable && (
                          <span
                            className="bw-grid-data__sort-icon"
                            data-active={sortEntry ? 'true' : undefined}
                            aria-hidden="true"
                          >
                            {sortEntry?.direction === 'asc' ? (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                              >
                                <path
                                  d="m6 15 6-6 6 6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : sortEntry?.direction === 'desc' ? (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                              >
                                <path
                                  d="m6 9 6 6 6-6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path
                                  d="m8 9 4-4 4 4M8 15l4 4 4-4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </span>
                        )}
                      </button>

                      {isFilterable && (
                        <GridFilterPopover
                          column={col}
                          activeFilter={activeFilter}
                          onApply={(next) => setColumnFilter(col.key, next)}
                        />
                      )}
                    </div>

                    {isResizable && (
                      <div
                        className="bw-grid-data__resizer"
                        data-resizing={resizingKey === col.key ? 'true' : undefined}
                        onPointerDown={(e) => startResize(e, col)}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {win.paddingTop > 0 && (
              <tr className="bw-grid-data__spacer" aria-hidden="true">
                <td colSpan={totalColSpan} style={{ height: `${win.paddingTop}px` }} />
              </tr>
            )}

            {renderedRows.length === 0 && !isLoading ? (
              <tr>
                <td
                  colSpan={totalColSpan}
                  style={{ height: 'auto', padding: 0, whiteSpace: 'normal' }}
                >
                  {emptyState ?? (
                    <EmptyState
                      size="md"
                      title={emptyTitle}
                      description={emptyDescription}
                      actions={
                        hasActiveFilters ? (
                          <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                            Clear filters
                          </Button>
                        ) : undefined
                      }
                    />
                  )}
                </td>
              </tr>
            ) : (
              renderedRows.map((row, localIdx) => {
                const absIdx = win.startIndex + localIdx;
                const rowKey = getRowKey(row, absIdx);
                const isSelected = selectedSet.has(rowKey);
                const isExpanded = expandedSet.has(rowKey);

                return (
                  <Fragment key={rowKey}>
                    <tr data-selected={isSelected ? 'true' : undefined}>
                      {expandable && (
                        <td
                          className="bw-grid-data__util-col"
                          data-sticky="left"
                          style={{ insetInlineStart: 0 }}
                        >
                          <div className="bw-grid-data__util-inner">
                            <button
                              type="button"
                              className="bw-grid-data__expand-btn"
                              data-expanded={isExpanded ? 'true' : undefined}
                              aria-expanded={isExpanded}
                              aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                              onClick={() =>
                                updateExpanded(
                                  isExpanded
                                    ? currentExpanded.filter((k) => k !== rowKey)
                                    : [...currentExpanded, rowKey],
                                )
                              }
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                              >
                                <path
                                  d="m9 6 6 6-6 6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      )}

                      {selectable && (
                        <td
                          className="bw-grid-data__util-col"
                          data-sticky="left"
                          style={{ insetInlineStart: expandable ? GRID_EXPAND_COL_WIDTH : 0 }}
                        >
                          <div className="bw-grid-data__util-inner">
                            <CheckboxField
                              size="sm"
                              checked={isSelected}
                              aria-label={`Select row ${rowKey}`}
                              onChange={(checked) =>
                                updateSelected(
                                  checked
                                    ? [...currentSelected, rowKey]
                                    : currentSelected.filter((k) => k !== rowKey),
                                )
                              }
                            />
                          </div>
                        </td>
                      )}

                      {visibleColumns.map((col) => {
                        const rawValue = getGridCellValue(row, col);
                        const stickyInfo = stickyOffsets[col.key];
                        const isEditing =
                          editingCell?.rowKey === rowKey && editingCell?.colKey === col.key;
                        const canEdit = Boolean(col.editable && onCellEdit);
                        const displayText = col.format
                          ? col.format(rawValue, row)
                          : rawValue === null || rawValue === undefined
                            ? '—'
                            : typeof rawValue === 'boolean'
                              ? rawValue
                                ? 'Yes'
                                : 'No'
                              : String(rawValue);

                        return (
                          <td
                            key={col.key}
                            data-align={col.align}
                            data-sticky={stickyInfo?.side}
                            data-sticky-edge={stickyInfo?.isEdge ? stickyInfo.side : undefined}
                            className={
                              canEdit && !isEditing ? 'bw-grid-data__cell-editable' : undefined
                            }
                            style={getStickyStyle(col.key)}
                            title={
                              !isEditing && typeof displayText === 'string'
                                ? displayText
                                : undefined
                            }
                            onDoubleClick={() => {
                              if (!canEdit) return;
                              setEditingCell({
                                rowKey,
                                colKey: col.key,
                                draft:
                                  rawValue === null || rawValue === undefined
                                    ? ''
                                    : String(rawValue),
                              });
                            }}
                          >
                            {isEditing ? (
                              col.editorType === 'select' ? (
                                <select
                                  className="bw-grid-data__editor-input"
                                  value={editingCell.draft}
                                  autoFocus
                                  onChange={(e) =>
                                    setEditingCell({ ...editingCell, draft: e.target.value })
                                  }
                                  onBlur={() => commitEdit(row, col)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitEdit(row, col);
                                    if (e.key === 'Escape') setEditingCell(null);
                                  }}
                                >
                                  {(col.editorOptions ?? col.filterOptions ?? []).map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              ) : col.editorType === 'boolean' ? (
                                <select
                                  className="bw-grid-data__editor-input"
                                  value={editingCell.draft}
                                  autoFocus
                                  onChange={(e) =>
                                    setEditingCell({ ...editingCell, draft: e.target.value })
                                  }
                                  onBlur={() => commitEdit(row, col)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitEdit(row, col);
                                    if (e.key === 'Escape') setEditingCell(null);
                                  }}
                                >
                                  <option value="true">Yes</option>
                                  <option value="false">No</option>
                                </select>
                              ) : (
                                <input
                                  type={
                                    col.editorType === 'number'
                                      ? 'number'
                                      : col.editorType === 'date'
                                        ? 'date'
                                        : 'text'
                                  }
                                  className="bw-grid-data__editor-input"
                                  value={editingCell.draft}
                                  autoFocus
                                  onChange={(e) =>
                                    setEditingCell({ ...editingCell, draft: e.target.value })
                                  }
                                  onBlur={() => commitEdit(row, col)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitEdit(row, col);
                                    if (e.key === 'Escape') setEditingCell(null);
                                  }}
                                />
                              )
                            ) : col.renderCell ? (
                              col.renderCell(rawValue, row, absIdx)
                            ) : (
                              displayText
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {expandable && isExpanded && renderExpandedRow && (
                      <tr className="bw-grid-data__expanded-row">
                        <td colSpan={totalColSpan}>{renderExpandedRow(row)}</td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}

            {win.paddingBottom > 0 && (
              <tr className="bw-grid-data__spacer" aria-hidden="true">
                <td colSpan={totalColSpan} style={{ height: `${win.paddingBottom}px` }} />
              </tr>
            )}
          </tbody>

          {showSummary && processedRows.length > 0 && (
            <tfoot>
              <tr>
                {expandable && (
                  <td
                    className="bw-grid-data__util-col"
                    data-sticky="left"
                    style={{ insetInlineStart: 0 }}
                  />
                )}
                {selectable && (
                  <td
                    className="bw-grid-data__util-col"
                    data-sticky="left"
                    style={{ insetInlineStart: expandable ? GRID_EXPAND_COL_WIDTH : 0 }}
                  />
                )}
                {visibleColumns.map((col, idx) => {
                  const stickyInfo = stickyOffsets[col.key];
                  const val = col.summary ? computeGridSummary(processedRows, col) : '';
                  const label = col.summaryLabel ?? (idx === 0 && !val ? 'Summary' : undefined);
                  return (
                    <td
                      key={col.key}
                      data-align={col.align}
                      data-sticky={stickyInfo?.side}
                      data-sticky-edge={stickyInfo?.isEdge ? stickyInfo.side : undefined}
                      style={getStickyStyle(col.key)}
                    >
                      {label && val ? `${label}: ${val}` : (label ?? val)}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>

        {isLoading && (
          <div className="bw-table__loading-overlay" aria-live="polite" aria-busy="true">
            <Loading size="md" />
          </div>
        )}

        {isLoadingMore && (
          <div className="bw-grid-data__loading-more">
            <Loading size="sm" />
            <span>Loading more records...</span>
          </div>
        )}
      </div>

      {/* Footer count */}
      <div className="bw-grid-data__footer-bar">
        <span>
          Showing <strong>{processedRows.length}</strong>
          {remoteTotal !== undefined ? ` of ${remoteTotal}` : ''} records
          {sort.length > 0 && ' · Sorted'}
          {onCellEdit && ' · Double-click editable cells to edit'}
        </span>
        {effectiveHasMore && !isLoadingMore && (
          <Button variant="ghost" size="sm" onClick={handleLoadMoreInternal}>
            Load more
          </Button>
        )}
      </div>
    </div>
  );
}
