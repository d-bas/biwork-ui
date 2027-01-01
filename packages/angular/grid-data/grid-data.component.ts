import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  type TemplateRef,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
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
import { BwActionBarComponent } from '@biwork/angular/action-bar';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwChipComponent } from '@biwork/angular/chip';
import { BwEmptyStateComponent } from '@biwork/angular/empty-state';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwLoadingComponent } from '@biwork/angular/loading';
import { BwPopoverComponent } from '@biwork/angular/popover';
import { BwGridFilterPopoverComponent } from './grid-filter-popover.component';

export interface GridCellEditEvent<T> {
  row: T;
  columnKey: string;
  value: unknown;
}

@Component({
  selector: 'bw-grid-data',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    BwActionBarComponent,
    BwButtonComponent,
    BwCheckboxFieldComponent,
    BwChipComponent,
    BwEmptyStateComponent,
    BwInputFieldComponent,
    BwLoadingComponent,
    BwPopoverComponent,
    BwGridFilterPopoverComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()">
      <!-- Toolbar -->
      @if (searchable() || showColumnEditor()) {
        <div class="bw-grid-data__toolbar">
          <div class="bw-grid-data__toolbar-start">
            @if (searchable()) {
              <div class="bw-grid-data__search">
                <bw-input-field
                  size="sm"
                  [placeholder]="searchPlaceholder()"
                  [value]="search()"
                  (valueChange)="search.set($event)"
                />
              </div>
            }
          </div>

          <div class="bw-grid-data__toolbar-end">
            @if (showColumnEditor()) {
              <bw-popover
                placement="bottom-end"
                padding="sm"
                width="16.5rem"
                ariaLabel="Edit columns"
              >
                <bw-button bwPopoverTrigger variant="secondary" size="sm">
                  Columns ({{ visibleColumns().length }}/{{ columns().length }})
                </bw-button>

                <div class="bw-grid-data__popover-form">
                  <p class="bw-grid-data__popover-title">Visible &amp; ordered columns</p>
                  <div class="bw-grid-data__popover-options">
                    @for (col of orderedColumns(); track col.key; let idx = $index) {
                      <div class="bw-grid-data__col-row">
                        <bw-checkbox-field
                          size="sm"
                          [label]="col.title"
                          [checked]="!hiddenCols().has(col.key)"
                          (checkedChange)="toggleColumnVisibility(col.key)"
                        />
                        <div class="bw-grid-data__col-actions">
                          <button
                            type="button"
                            class="bw-grid-data__icon-btn"
                            [disabled]="idx === 0"
                            [attr.aria-label]="'Move ' + col.title + ' up'"
                            (click)="moveColumn(col.key, -1)"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            class="bw-grid-data__icon-btn"
                            [disabled]="idx === orderedColumns().length - 1"
                            [attr.aria-label]="'Move ' + col.title + ' down'"
                            (click)="moveColumn(col.key, 1)"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                  <div class="bw-grid-data__popover-footer">
                    <bw-button variant="ghost" size="sm" (clicked)="resetColumns()"
                      >Reset</bw-button
                    >
                  </div>
                </div>
              </bw-popover>
            }
            <ng-content select="[bwGridToolbarEnd]" />
          </div>
        </div>
      }

      <!-- Active Filter Chips -->
      @if (showFilterBar() && hasActiveFilters()) {
        <div class="bw-grid-data__filter-bar" role="region" aria-label="Active filters">
          <span class="bw-grid-data__filter-bar-label">Filters:</span>
          @if (search().trim()) {
            <bw-chip
              size="sm"
              color="primary"
              variant="soft"
              [removable]="true"
              (removed)="search.set('')"
            >
              Search: {{ search().trim() }}
            </bw-chip>
          }
          @for (f of filters(); track f.key) {
            <bw-chip
              size="sm"
              color="primary"
              variant="soft"
              [removable]="true"
              (removed)="setColumnFilter(f.key, null)"
            >
              {{ formatChip(f) }}
            </bw-chip>
          }
          <bw-button variant="ghost" size="sm" (clicked)="clearAllFilters()">Clear all</bw-button>
        </div>
      }

      <!-- Bulk selection ActionBar -->
      @if (selectable() && selectedKeys().length > 0) {
        <bw-action-bar [selectedCount]="selectedKeys().length" (cleared)="clearSelection()">
          <ng-content select="[bwGridSelectionActions]" />
        </bw-action-bar>
      }

      @if (remoteError()) {
        <div class="bw-grid-data__error" role="alert">{{ remoteError() }}</div>
      }

      <!-- Scrollable viewport -->
      <div
        class="bw-grid-data__viewport"
        [style.max-height]="maxHeightCss()"
        [style.--bw-gd-row-h]="rowHeight() + 'px'"
        (scroll)="onScroll($event)"
      >
        <table class="bw-grid-data__table">
          <thead>
            <tr>
              @if (expandable()) {
                <th
                  class="bw-grid-data__util-col"
                  data-sticky="left"
                  [style.width.px]="expandColWidth"
                  style="inset-inline-start: 0"
                  aria-label="Expand row"
                ></th>
              }

              @if (selectable()) {
                <th
                  class="bw-grid-data__util-col"
                  data-sticky="left"
                  [style.width.px]="selectColWidth"
                  [style.inset-inline-start.px]="expandable() ? expandColWidth : 0"
                >
                  <div class="bw-grid-data__util-inner">
                    <bw-checkbox-field
                      size="sm"
                      [checked]="allSelected()"
                      [indeterminate]="someSelected()"
                      (checkedChange)="toggleSelectAll($event)"
                    />
                  </div>
                </th>
              }

              @for (col of visibleColumns(); track col.key) {
                <th
                  [attr.data-align]="col.align || null"
                  [attr.data-sticky]="getStickySide(col.key)"
                  [attr.data-sticky-edge]="getStickyEdge(col.key)"
                  [attr.aria-sort]="getAriaSort(col.key)"
                  [style.width.px]="getColWidth(col)"
                  [style.min-width.px]="col.minWidth ?? defaultMinWidth"
                  [style.inset-inline-start]="getStickyLeft(col.key)"
                  [style.inset-inline-end]="getStickyRight(col.key)"
                >
                  <div class="bw-grid-data__head-cell">
                    <button
                      type="button"
                      class="bw-grid-data__sort-btn"
                      [attr.data-align]="col.align || null"
                      [disabled]="col.sortable === false"
                      (click)="onSortClick($event, col)"
                    >
                      <span class="bw-grid-data__head-title">{{ col.title }}</span>
                      @if (col.sortable !== false) {
                        <span
                          class="bw-grid-data__sort-icon"
                          [attr.data-active]="getSortDirection(col.key) ? 'true' : null"
                          aria-hidden="true"
                        >
                          @if (getSortDirection(col.key) === 'asc') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2.4"
                            >
                              <path
                                d="m6 15 6-6 6 6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                            </svg>
                          } @else if (getSortDirection(col.key) === 'desc') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2.4"
                            >
                              <path
                                d="m6 9 6 6 6-6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                            </svg>
                          } @else {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                            >
                              <path
                                d="m8 9 4-4 4 4M8 15l4 4 4-4"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                            </svg>
                          }
                        </span>
                      }
                    </button>

                    @if (col.filterable !== false) {
                      <bw-grid-filter-popover
                        [column]="col"
                        [activeFilter]="getFilter(col.key)"
                        (filterApply)="setColumnFilter(col.key, $event)"
                      />
                    }
                  </div>

                  @if (col.resizable !== false) {
                    <div
                      class="bw-grid-data__resizer"
                      [attr.data-resizing]="resizingKey() === col.key ? 'true' : null"
                      (pointerdown)="startResize($event, col)"
                    ></div>
                  }
                </th>
              }
            </tr>
          </thead>

          <tbody>
            @if (virtualWin().paddingTop > 0) {
              <tr class="bw-grid-data__spacer" aria-hidden="true">
                <td
                  [attr.colspan]="totalColSpan()"
                  [style.height.px]="virtualWin().paddingTop"
                ></td>
              </tr>
            }

            @if (renderedRows().length === 0 && !isLoading()) {
              <tr>
                <td
                  [attr.colspan]="totalColSpan()"
                  style="height: auto; padding: 0; white-space: normal;"
                >
                  <bw-empty-state
                    size="md"
                    [title]="emptyTitle()"
                    [description]="emptyDescription()"
                  >
                    @if (hasActiveFilters()) {
                      <bw-button
                        bwEmptyActions
                        variant="secondary"
                        size="sm"
                        (clicked)="clearAllFilters()"
                      >
                        Clear filters
                      </bw-button>
                    }
                  </bw-empty-state>
                </td>
              </tr>
            } @else {
              @for (item of renderedRows(); track item.key) {
                <tr [attr.data-selected]="isSelected(item.key) ? 'true' : null">
                  @if (expandable()) {
                    <td
                      class="bw-grid-data__util-col"
                      data-sticky="left"
                      style="inset-inline-start: 0"
                    >
                      <div class="bw-grid-data__util-inner">
                        <button
                          type="button"
                          class="bw-grid-data__expand-btn"
                          [attr.data-expanded]="isExpanded(item.key) ? 'true' : null"
                          [attr.aria-expanded]="isExpanded(item.key) ? 'true' : 'false'"
                          [attr.aria-label]="isExpanded(item.key) ? 'Collapse row' : 'Expand row'"
                          (click)="toggleExpand(item.key)"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.2"
                          >
                            <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  }

                  @if (selectable()) {
                    <td
                      class="bw-grid-data__util-col"
                      data-sticky="left"
                      [style.inset-inline-start.px]="expandable() ? expandColWidth : 0"
                    >
                      <div class="bw-grid-data__util-inner">
                        <bw-checkbox-field
                          size="sm"
                          [checked]="isSelected(item.key)"
                          (checkedChange)="toggleSelectRow(item.key, $event)"
                        />
                      </div>
                    </td>
                  }

                  @for (col of visibleColumns(); track col.key) {
                    <td
                      [attr.data-align]="col.align || null"
                      [attr.data-sticky]="getStickySide(col.key)"
                      [attr.data-sticky-edge]="getStickyEdge(col.key)"
                      [class.bw-grid-data__cell-editable]="
                        canEdit(col) && !isEditing(item.key, col.key)
                      "
                      [style.inset-inline-start]="getStickyLeft(col.key)"
                      [style.inset-inline-end]="getStickyRight(col.key)"
                      (dblclick)="beginEdit(item.row, item.key, col)"
                    >
                      @if (isEditing(item.key, col.key)) {
                        @if (col.editorType === 'select' || col.editorType === 'boolean') {
                          <select
                            class="bw-grid-data__editor-input"
                            [value]="editingCell()?.draft ?? ''"
                            (change)="updateEditDraft($event)"
                            (blur)="commitEdit(item.row, col)"
                            (keydown.enter)="commitEdit(item.row, col)"
                            (keydown.escape)="cancelEdit()"
                          >
                            @if (col.editorType === 'boolean') {
                              <option value="true">Yes</option>
                              <option value="false">No</option>
                            } @else {
                              @for (
                                opt of col.editorOptions ?? col.filterOptions ?? [];
                                track opt.value
                              ) {
                                <option [value]="opt.value">{{ opt.label }}</option>
                              }
                            }
                          </select>
                        } @else {
                          <input
                            class="bw-grid-data__editor-input"
                            [type]="
                              col.editorType === 'number'
                                ? 'number'
                                : col.editorType === 'date'
                                  ? 'date'
                                  : 'text'
                            "
                            [value]="editingCell()?.draft ?? ''"
                            (input)="updateEditDraft($event)"
                            (blur)="commitEdit(item.row, col)"
                            (keydown.enter)="commitEdit(item.row, col)"
                            (keydown.escape)="cancelEdit()"
                          />
                        }
                      } @else if (cellTemplate()) {
                        <ng-container
                          *ngTemplateOutlet="
                            cellTemplate()!;
                            context: {
                              $implicit: getRawValue(item.row, col),
                              row: item.row,
                              column: col,
                            }
                          "
                        />
                      } @else {
                        {{ formatCellValue(item.row, col) }}
                      }
                    </td>
                  }
                </tr>

                @if (expandable() && isExpanded(item.key) && expandedRowTemplate()) {
                  <tr class="bw-grid-data__expanded-row">
                    <td [attr.colspan]="totalColSpan()">
                      <ng-container
                        *ngTemplateOutlet="expandedRowTemplate()!; context: { $implicit: item.row }"
                      />
                    </td>
                  </tr>
                }
              }
            }

            @if (virtualWin().paddingBottom > 0) {
              <tr class="bw-grid-data__spacer" aria-hidden="true">
                <td
                  [attr.colspan]="totalColSpan()"
                  [style.height.px]="virtualWin().paddingBottom"
                ></td>
              </tr>
            }
          </tbody>

          @if (showSummary() && processedRows().length > 0) {
            <tfoot>
              <tr>
                @if (expandable()) {
                  <td
                    class="bw-grid-data__util-col"
                    data-sticky="left"
                    style="inset-inline-start: 0"
                  ></td>
                }
                @if (selectable()) {
                  <td
                    class="bw-grid-data__util-col"
                    data-sticky="left"
                    [style.inset-inline-start.px]="expandable() ? expandColWidth : 0"
                  ></td>
                }
                @for (col of visibleColumns(); track col.key; let idx = $index) {
                  <td
                    [attr.data-align]="col.align || null"
                    [attr.data-sticky]="getStickySide(col.key)"
                    [attr.data-sticky-edge]="getStickyEdge(col.key)"
                    [style.inset-inline-start]="getStickyLeft(col.key)"
                    [style.inset-inline-end]="getStickyRight(col.key)"
                  >
                    {{ formatSummaryCell(col, idx) }}
                  </td>
                }
              </tr>
            </tfoot>
          }
        </table>

        @if (isLoading()) {
          <div class="bw-table__loading-overlay" aria-live="polite" aria-busy="true">
            <bw-loading size="md" />
          </div>
        }

        @if (isLoadingMore()) {
          <div class="bw-grid-data__loading-more">
            <bw-loading size="sm" />
            <span>Loading more records...</span>
          </div>
        }
      </div>

      <!-- Footer count -->
      <div class="bw-grid-data__footer-bar">
        <span>
          Showing <strong>{{ processedRows().length }}</strong>
          @if (remoteTotal() !== undefined) {
            of {{ remoteTotal() }}
          }
          records
          @if (sort().length > 0) {
            · Sorted
          }
          @if (editable()) {
            · Double-click editable cells to edit
          }
        </span>
        @if (effectiveHasMore() && !isLoadingMore()) {
          <bw-button variant="ghost" size="sm" (clicked)="triggerLoadMore()">Load more</bw-button>
        }
      </div>
    </div>
  `,
})
export class BwGridDataComponent<T> {
  protected readonly expandColWidth = GRID_EXPAND_COL_WIDTH;
  protected readonly selectColWidth = GRID_SELECT_COL_WIDTH;
  protected readonly defaultMinWidth = GRID_DEFAULT_MIN_WIDTH;

  readonly columns = input.required<ReadonlyArray<GridColumnBase<T>>>();
  readonly rows = input<ReadonlyArray<T>>([]);
  readonly getRowKey = input.required<(row: T, index: number) => string | number>();
  readonly dataSource = input<GridDataSource<T> | undefined>(undefined);
  readonly pageSize = input(40);
  readonly searchable = input(true);
  readonly searchPlaceholder = input('Search records...');
  readonly showFilterBar = input(true);
  readonly showColumnEditor = input(true);
  readonly selectable = input(false);
  readonly expandable = input(false);
  readonly multiSort = input(true);
  readonly editable = input(false);
  readonly virtualized = input(false);
  readonly rowHeight = input(28);
  readonly height = input<number | string>(420);
  readonly overscan = input(5);
  readonly hasMore = input(false);
  readonly loading = input(false);
  readonly loadingMore = input(false);
  readonly showSummary = input(false);
  readonly emptyTitle = input('No data available');
  readonly emptyDescription = input(
    'Try adjusting your search or filters to see matching records.',
  );
  readonly cellTemplate = input<
    TemplateRef<{ $implicit: unknown; row: T; column: GridColumnBase<T> }> | undefined
  >(undefined);
  readonly expandedRowTemplate = input<TemplateRef<{ $implicit: T }> | undefined>(undefined);
  readonly className = input('');

  readonly selectedKeys = model<Array<string | number>>([]);
  readonly expandedKeys = model<Array<string | number>>([]);
  readonly cellEdit = output<GridCellEditEvent<T>>();
  readonly loadMore = output<void>();

  protected readonly rootClass = computed(() => getGridDataClasses(this.className()));
  protected readonly search = signal('');
  protected readonly sort = signal<GridSortState[]>([]);
  protected readonly filters = signal<GridFilterValue[]>([]);
  protected readonly columnOrder = signal<string[]>([]);
  protected readonly hiddenCols = signal<Set<string>>(new Set());
  protected readonly colWidths = signal<Record<string, number>>({});
  protected readonly resizingKey = signal<string | null>(null);
  protected readonly scrollTop = signal(0);
  protected readonly editingCell = signal<{
    rowKey: string | number;
    colKey: string;
    draft: string;
  } | null>(null);

  // Remote dataSource signals
  private readonly remoteRows = signal<T[]>([]);
  protected readonly remoteTotal = signal<number | undefined>(undefined);
  private readonly remoteHasMore = signal(false);
  private readonly remoteLoading = signal(false);
  private readonly remoteLoadingMore = signal(false);
  protected readonly remoteError = signal<string | null>(null);
  private readonly remotePage = signal(1);

  protected readonly orderedColumns = computed(() => {
    const cols = this.columns();
    const order = this.columnOrder();
    const map = new Map(cols.map((c) => [c.key, c]));
    const list = order.map((k) => map.get(k)).filter((c): c is GridColumnBase<T> => Boolean(c));
    return list.length > 0 ? list : [...cols];
  });

  protected readonly visibleColumns = computed(() =>
    this.orderedColumns().filter((c) => !this.hiddenCols().has(c.key)),
  );

  protected readonly processedRows = computed(() => {
    if (this.dataSource()) return this.remoteRows();
    const filtered = applyGridFilters(this.rows(), this.columns(), this.filters(), this.search());
    return applyGridSort(filtered, this.columns(), this.sort());
  });

  protected readonly stickyOffsets = computed(() =>
    computeGridStickyOffsets(this.visibleColumns(), this.colWidths(), {
      showSelect: this.selectable(),
      showExpand: this.expandable(),
    }),
  );

  protected readonly totalColSpan = computed(
    () => this.visibleColumns().length + (this.selectable() ? 1 : 0) + (this.expandable() ? 1 : 0),
  );

  protected readonly virtualWin = computed(() => {
    const rows = this.processedRows();
    if (!this.virtualized()) {
      return { startIndex: 0, endIndex: rows.length, paddingTop: 0, paddingBottom: 0 };
    }
    const h = typeof this.height() === 'number' ? (this.height() as number) : 420;
    const v = computeVirtualWindow({
      totalCount: rows.length,
      itemHeight: this.rowHeight(),
      viewportHeight: h,
      scrollTop: this.scrollTop(),
      overscan: this.overscan(),
    });
    return {
      startIndex: v.startIndex,
      endIndex: v.endIndex,
      paddingTop: v.offsetTop,
      paddingBottom: Math.max(
        0,
        v.totalHeight - v.offsetTop - (v.endIndex - v.startIndex) * this.rowHeight(),
      ),
    };
  });

  protected readonly renderedRows = computed(() => {
    const win = this.virtualWin();
    const rows = this.processedRows();
    const keyFn = this.getRowKey();
    return rows.slice(win.startIndex, win.endIndex).map((row, localIdx) => {
      const index = win.startIndex + localIdx;
      return { row, index, key: keyFn(row, index) };
    });
  });

  protected readonly hasActiveFilters = computed(
    () => this.filters().length > 0 || this.search().trim().length > 0,
  );
  protected readonly isLoading = computed(() =>
    this.dataSource() ? this.remoteLoading() : this.loading(),
  );
  protected readonly isLoadingMore = computed(() =>
    this.dataSource() ? this.remoteLoadingMore() : this.loadingMore(),
  );
  protected readonly effectiveHasMore = computed(() =>
    this.dataSource() ? this.remoteHasMore() : this.hasMore(),
  );
  protected readonly maxHeightCss = computed(() => {
    const h = this.height();
    return typeof h === 'number' ? `${h}px` : h;
  });

  private readonly selectedSet = computed(() => new Set(this.selectedKeys()));
  private readonly expandedSet = computed(() => new Set(this.expandedKeys()));

  protected readonly allSelected = computed(() => {
    const rows = this.processedRows();
    if (rows.length === 0) return false;
    const keyFn = this.getRowKey();
    const sel = this.selectedSet();
    return rows.every((r, i) => sel.has(keyFn(r, i)));
  });

  protected readonly someSelected = computed(() => {
    const rows = this.processedRows();
    if (rows.length === 0 || this.allSelected()) return false;
    const keyFn = this.getRowKey();
    const sel = this.selectedSet();
    return rows.some((r, i) => sel.has(keyFn(r, i)));
  });

  constructor() {
    effect(() => {
      const cols = this.columns();
      this.columnOrder.update((prev) => {
        const existing = prev.filter((k) => cols.some((c) => c.key === k));
        const added = cols.filter((c) => !existing.includes(c.key)).map((c) => c.key);
        return added.length > 0 || existing.length !== prev.length ? [...existing, ...added] : prev;
      });
      if (this.hiddenCols().size === 0 && cols.some((c) => c.hidden)) {
        this.hiddenCols.set(new Set(cols.filter((c) => c.hidden).map((c) => c.key)));
      }
    });

    effect((onCleanup) => {
      const ds = this.dataSource();
      if (!ds) return;
      const controller = new AbortController();
      const pageSize = this.pageSize();
      const sort = this.sort();
      const filters = this.filters();
      const search = this.search();

      this.remoteLoading.set(true);
      this.remoteError.set(null);
      this.remotePage.set(1);

      ds(
        { page: 1, pageSize, offset: 0, limit: pageSize, sort, filters, search },
        controller.signal,
      )
        .then((res) => {
          if (controller.signal.aborted) return;
          this.remoteRows.set([...res.rows]);
          this.remoteTotal.set(res.totalCount);
          this.remoteHasMore.set(res.hasMore);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          this.remoteError.set(err instanceof Error ? err.message : 'Failed to load data');
        })
        .finally(() => {
          if (!controller.signal.aborted) this.remoteLoading.set(false);
        });

      onCleanup(() => controller.abort());
    });
  }

  protected getColWidth(col: GridColumnBase<T>): number {
    return this.colWidths()[col.key] ?? col.width ?? GRID_DEFAULT_COL_WIDTH;
  }

  protected getStickySide(key: string): string | null {
    return this.stickyOffsets()[key]?.side ?? null;
  }

  protected getStickyEdge(key: string): string | null {
    const info = this.stickyOffsets()[key];
    return info?.isEdge ? info.side : null;
  }

  protected getStickyLeft(key: string): string | null {
    const info = this.stickyOffsets()[key];
    return info?.side === 'left' ? `${info.offset}px` : null;
  }

  protected getStickyRight(key: string): string | null {
    const info = this.stickyOffsets()[key];
    return info?.side === 'right' ? `${info.offset}px` : null;
  }

  protected getSortDirection(key: string): 'asc' | 'desc' | null {
    return this.sort().find((s) => s.key === key)?.direction ?? null;
  }

  protected getAriaSort(key: string): string | null {
    const dir = this.getSortDirection(key);
    return dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : null;
  }

  protected onSortClick(event: MouseEvent, col: GridColumnBase<T>): void {
    if (col.sortable === false) return;
    this.sort.update((prev) => toggleGridSort(prev, col.key, this.multiSort() && event.shiftKey));
  }

  protected getFilter(key: string): GridFilterValue | undefined {
    return this.filters().find((f) => f.key === key);
  }

  protected setColumnFilter(key: string, next: GridFilterValue | null): void {
    this.filters.update((prev) => {
      const without = prev.filter((f) => f.key !== key);
      return next ? [...without, next] : without;
    });
  }

  protected clearAllFilters(): void {
    this.filters.set([]);
    this.search.set('');
  }

  protected formatChip(filter: GridFilterValue): string {
    const col = this.columns().find((c) => c.key === filter.key);
    return formatGridFilterChip(filter, col);
  }

  protected getRawValue(row: T, col: GridColumnBase<T>): unknown {
    return getGridCellValue(row, col);
  }

  protected formatCellValue(row: T, col: GridColumnBase<T>): string {
    const raw = getGridCellValue(row, col);
    if (col.format) return col.format(raw, row);
    if (raw === null || raw === undefined) return '—';
    if (typeof raw === 'boolean') return raw ? 'Yes' : 'No';
    return String(raw);
  }

  protected formatSummaryCell(col: GridColumnBase<T>, idx: number): string {
    const val = col.summary ? computeGridSummary(this.processedRows(), col) : '';
    const label = col.summaryLabel ?? (idx === 0 && !val ? 'Summary' : undefined);
    if (label && val) return `${label}: ${val}`;
    return label ?? val;
  }

  protected isSelected(key: string | number): boolean {
    return this.selectedSet().has(key);
  }

  protected isExpanded(key: string | number): boolean {
    return this.expandedSet().has(key);
  }

  protected toggleSelectAll(checked: boolean): void {
    const keyFn = this.getRowKey();
    this.selectedKeys.set(checked ? this.processedRows().map((r, i) => keyFn(r, i)) : []);
  }

  protected toggleSelectRow(key: string | number, checked: boolean): void {
    this.selectedKeys.update((prev) => (checked ? [...prev, key] : prev.filter((k) => k !== key)));
  }

  protected clearSelection(): void {
    this.selectedKeys.set([]);
  }

  protected toggleExpand(key: string | number): void {
    this.expandedKeys.update((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  protected canEdit(col: GridColumnBase<T>): boolean {
    return Boolean(this.editable() && col.editable);
  }

  protected isEditing(rowKey: string | number, colKey: string): boolean {
    const cur = this.editingCell();
    return cur?.rowKey === rowKey && cur?.colKey === colKey;
  }

  protected beginEdit(row: T, rowKey: string | number, col: GridColumnBase<T>): void {
    if (!this.canEdit(col)) return;
    const raw = getGridCellValue(row, col);
    this.editingCell.set({
      rowKey,
      colKey: col.key,
      draft: raw === null || raw === undefined ? '' : String(raw),
    });
  }

  protected updateEditDraft(event: Event): void {
    const cur = this.editingCell();
    if (!cur) return;
    const val = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.editingCell.set({ ...cur, draft: val });
  }

  protected commitEdit(row: T, col: GridColumnBase<T>): void {
    const cur = this.editingCell();
    if (!cur) return;
    let nextValue: unknown = cur.draft;
    if (col.editorType === 'number') {
      const n = Number(cur.draft);
      nextValue = Number.isFinite(n) ? n : 0;
    } else if (col.editorType === 'boolean') {
      nextValue = cur.draft === 'true';
    }
    this.editingCell.set(null);
    this.cellEdit.emit({ row, columnKey: col.key, value: nextValue });
  }

  protected cancelEdit(): void {
    this.editingCell.set(null);
  }

  protected startResize(event: PointerEvent, col: GridColumnBase<T>): void {
    event.preventDefault();
    event.stopPropagation();
    const isRtl = isRtlElement(event.currentTarget as Element | null);
    const startX = event.clientX;
    const startWidth = this.getColWidth(col);
    const minW = col.minWidth ?? GRID_DEFAULT_MIN_WIDTH;
    const maxW = col.maxWidth ?? 640;
    this.resizingKey.set(col.key);

    const onMove = (moveEvent: PointerEvent) => {
      const delta = isRtl ? startX - moveEvent.clientX : moveEvent.clientX - startX;
      const next = Math.min(maxW, Math.max(minW, Math.round(startWidth + delta)));
      this.colWidths.update((prev) => ({ ...prev, [col.key]: next }));
    };

    const onUp = () => {
      this.resizingKey.set(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  protected toggleColumnVisibility(key: string): void {
    this.hiddenCols.update((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (this.visibleColumns().length > 1) {
        next.add(key);
      }
      return next;
    });
  }

  protected moveColumn(key: string, dir: -1 | 1): void {
    this.columnOrder.update((prev) => {
      const idx = prev.indexOf(key);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }

  protected resetColumns(): void {
    this.columnOrder.set(this.columns().map((c) => c.key));
    this.hiddenCols.set(
      new Set(
        this.columns()
          .filter((c) => c.hidden)
          .map((c) => c.key),
      ),
    );
    this.colWidths.set({});
  }

  protected onScroll(event: Event): void {
    const el = event.currentTarget as HTMLDivElement;
    if (this.virtualized()) this.scrollTop.set(el.scrollTop);
    if (
      shouldLoadMore({
        scrollTop: el.scrollTop,
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        threshold: 140,
        hasMore: this.effectiveHasMore(),
        loading: this.isLoadingMore(),
      })
    ) {
      this.triggerLoadMore();
    }
  }

  protected triggerLoadMore(): void {
    const ds = this.dataSource();
    if (ds) {
      if (this.remoteLoading() || this.remoteLoadingMore() || !this.remoteHasMore()) return;
      const nextPage = this.remotePage() + 1;
      const offset = this.remoteRows().length;
      const pageSize = this.pageSize();
      this.remoteLoadingMore.set(true);
      ds({
        page: nextPage,
        pageSize,
        offset,
        limit: pageSize,
        sort: this.sort(),
        filters: this.filters(),
        search: this.search(),
      })
        .then((res) => {
          this.remoteRows.update((prev) => [...prev, ...res.rows]);
          this.remoteTotal.set(res.totalCount);
          this.remoteHasMore.set(res.hasMore);
          this.remotePage.set(nextPage);
        })
        .catch((err: unknown) => {
          this.remoteError.set(err instanceof Error ? err.message : 'Failed to load more data');
        })
        .finally(() => this.remoteLoadingMore.set(false));
    } else if (this.hasMore() && !this.loadingMore()) {
      this.loadMore.emit();
    }
  }
}
