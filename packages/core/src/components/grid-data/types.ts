import type { TableAlign } from '../table/index.js';

export type GridFilterType = 'text' | 'number' | 'boolean' | 'date' | 'datetime' | 'select';
export type GridEditorType = 'text' | 'number' | 'boolean' | 'date' | 'select';
export type GridSortDirection = 'asc' | 'desc';
export type GridStickySide = 'left' | 'right';
export type GridSummaryType = 'sum' | 'avg' | 'min' | 'max' | 'count';

export type GridFilterOperator =
  | 'contains'
  | 'notContains'
  | 'equals'
  | 'notEquals'
  | 'startsWith'
  | 'endsWith'
  | 'isEmpty'
  | 'isNotEmpty'
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'before'
  | 'after'
  | 'is'
  | 'in';

export interface GridSortState {
  key: string;
  direction: GridSortDirection;
}

export interface GridFilterOption {
  value: string;
  label: string;
}

export interface GridFilterValue {
  key: string;
  type: GridFilterType;
  operator: GridFilterOperator;
  value?: unknown;
  valueTo?: unknown;
}

export interface GridColumnBase<T = Record<string, unknown>> {
  key: string;
  title: string;
  accessor?: (row: T) => unknown;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: TableAlign;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: GridFilterType;
  filterOptions?: ReadonlyArray<GridFilterOption>;
  editable?: boolean;
  editorType?: GridEditorType;
  editorOptions?: ReadonlyArray<GridFilterOption>;
  sticky?: GridStickySide;
  resizable?: boolean;
  hidden?: boolean;
  summary?: GridSummaryType | ((rows: ReadonlyArray<T>) => string | number);
  summaryLabel?: string;
  format?: (value: unknown, row: T) => string;
}

export interface GridStickyOffset {
  side: GridStickySide;
  offset: number;
  isEdge: boolean;
}

export interface GridDataQuery {
  page: number;
  pageSize: number;
  offset: number;
  limit: number;
  sort: ReadonlyArray<GridSortState>;
  filters: ReadonlyArray<GridFilterValue>;
  search: string;
}

export interface GridDataResult<T> {
  rows: ReadonlyArray<T>;
  totalCount?: number;
  hasMore: boolean;
}

export type GridDataSource<T> = (
  query: GridDataQuery,
  signal?: AbortSignal,
) => Promise<GridDataResult<T>>;
