import { cn } from '../../utils/index.js';
import type {
  GridColumnBase,
  GridFilterOperator,
  GridFilterOption,
  GridFilterType,
  GridFilterValue,
  GridSortState,
  GridStickyOffset,
} from './types.js';

export const GRID_SELECT_COL_WIDTH = 44;
export const GRID_EXPAND_COL_WIDTH = 40;
export const GRID_DEFAULT_COL_WIDTH = 160;
export const GRID_DEFAULT_MIN_WIDTH = 80;

export function getGridDataClasses(extraClass?: string): string {
  return cn('bw-grid-data', extraClass);
}

export function getGridCellValue<T>(row: T, col: GridColumnBase<T>): unknown {
  if (col.accessor) return col.accessor(row);
  if (row && typeof row === 'object') {
    return (row as Record<string, unknown>)[col.key];
  }
  return undefined;
}

export function getGridFilterOperators(type: GridFilterType): ReadonlyArray<GridFilterOption & { value: GridFilterOperator }> {
  switch (type) {
    case 'number':
      return [
        { value: 'eq', label: 'Equals (=)' },
        { value: 'neq', label: 'Not equals (≠)' },
        { value: 'gt', label: 'Greater than (>)' },
        { value: 'gte', label: 'Greater or equal (≥)' },
        { value: 'lt', label: 'Less than (<)' },
        { value: 'lte', label: 'Less or equal (≤)' },
        { value: 'between', label: 'Between' },
      ];
    case 'date':
    case 'datetime':
      return [
        { value: 'eq', label: 'On' },
        { value: 'before', label: 'Before' },
        { value: 'after', label: 'After' },
        { value: 'between', label: 'Between' },
      ];
    case 'boolean':
      return [{ value: 'is', label: 'Is' }];
    case 'select':
      return [{ value: 'in', label: 'Is any of' }];
    case 'text':
    default:
      return [
        { value: 'contains', label: 'Contains' },
        { value: 'notContains', label: 'Does not contain' },
        { value: 'equals', label: 'Equals' },
        { value: 'notEquals', label: 'Not equals' },
        { value: 'startsWith', label: 'Starts with' },
        { value: 'endsWith', label: 'Ends with' },
        { value: 'isEmpty', label: 'Is empty' },
        { value: 'isNotEmpty', label: 'Is not empty' },
      ];
  }
}

export function getDefaultFilterOperator(type: GridFilterType): GridFilterOperator {
  return getGridFilterOperators(type)[0]?.value ?? 'contains';
}

function toTimestamp(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? Number.NaN : parsed;
  }
  return Number.NaN;
}

function matchesSingleFilter(raw: unknown, filter: GridFilterValue): boolean {
  const { type, operator, value, valueTo } = filter;

  if (operator === 'isEmpty') {
    return raw === null || raw === undefined || String(raw).trim() === '';
  }
  if (operator === 'isNotEmpty') {
    return raw !== null && raw !== undefined && String(raw).trim() !== '';
  }

  if (type === 'boolean') {
    if (value === undefined || value === null || value === '') return true;
    const expected = value === true || value === 'true';
    return Boolean(raw) === expected;
  }

  if (type === 'select') {
    const list = Array.isArray(value) ? value.map(String) : [];
    if (list.length === 0) return true;
    return list.includes(String(raw ?? ''));
  }

  if (type === 'number') {
    const num = Number(raw);
    const target = Number(value);
    if (!Number.isFinite(num) || !Number.isFinite(target)) return false;
    switch (operator) {
      case 'eq':
        return num === target;
      case 'neq':
        return num !== target;
      case 'gt':
        return num > target;
      case 'gte':
        return num >= target;
      case 'lt':
        return num < target;
      case 'lte':
        return num <= target;
      case 'between': {
        const upper = Number(valueTo);
        if (!Number.isFinite(upper)) return num >= target;
        return num >= Math.min(target, upper) && num <= Math.max(target, upper);
      }
      default:
        return true;
    }
  }

  if (type === 'date' || type === 'datetime') {
    const rawTs = toTimestamp(raw);
    const targetTs = toTimestamp(value);
    if (Number.isNaN(rawTs) || Number.isNaN(targetTs)) return false;

    const normalize = (ts: number) => {
      if (type === 'date') {
        const d = new Date(ts);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      }
      return ts;
    };

    const r = normalize(rawTs);
    const t = normalize(targetTs);
    switch (operator) {
      case 'eq':
        return r === t;
      case 'before':
        return r < t;
      case 'after':
        return r > t;
      case 'between': {
        const toTs = toTimestamp(valueTo);
        if (Number.isNaN(toTs)) return r >= t;
        const t2 = normalize(toTs);
        return r >= Math.min(t, t2) && r <= Math.max(t, t2);
      }
      default:
        return true;
    }
  }

  const hay = String(raw ?? '').toLowerCase();
  const needle = String(value ?? '').toLowerCase();
  if (!needle) return true;
  switch (operator) {
    case 'contains':
      return hay.includes(needle);
    case 'notContains':
      return !hay.includes(needle);
    case 'equals':
      return hay === needle;
    case 'notEquals':
      return hay !== needle;
    case 'startsWith':
      return hay.startsWith(needle);
    case 'endsWith':
      return hay.endsWith(needle);
    default:
      return true;
  }
}

export function applyGridFilters<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<GridColumnBase<T>>,
  filters: ReadonlyArray<GridFilterValue>,
  search = '',
): T[] {
  const colMap = new Map(columns.map((c) => [c.key, c]));
  const needle = search.trim().toLowerCase();

  return rows.filter((row) => {
    if (needle) {
      const matched = columns.some((col) => {
        const val = getGridCellValue(row, col);
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(needle);
      });
      if (!matched) return false;
    }

    return filters.every((filter) => {
      const col = colMap.get(filter.key);
      if (!col) return true;
      return matchesSingleFilter(getGridCellValue(row, col), filter);
    });
  });
}

export function applyGridSort<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<GridColumnBase<T>>,
  sort: ReadonlyArray<GridSortState>,
): T[] {
  if (sort.length === 0) return [...rows];
  const colMap = new Map(columns.map((c) => [c.key, c]));
  const copy = [...rows];

  copy.sort((a, b) => {
    for (const entry of sort) {
      const col = colMap.get(entry.key);
      if (!col) continue;
      const av = getGridCellValue(a, col);
      const bv = getGridCellValue(b, col);

      const aNull = av === null || av === undefined || av === '';
      const bNull = bv === null || bv === undefined || bv === '';
      if (aNull && bNull) continue;
      if (aNull) return 1;
      if (bNull) return -1;

      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else if (typeof av === 'boolean' && typeof bv === 'boolean') {
        cmp = Number(av) - Number(bv);
      } else if (col.filterType === 'date' || col.filterType === 'datetime') {
        const at = toTimestamp(av);
        const bt = toTimestamp(bv);
        cmp = Number.isNaN(at) || Number.isNaN(bt)
          ? String(av).localeCompare(String(bv))
          : at - bt;
      } else {
        cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' });
      }

      if (cmp !== 0) {
        return entry.direction === 'asc' ? cmp : -cmp;
      }
    }
    return 0;
  });

  return copy;
}

export function toggleGridSort(
  current: ReadonlyArray<GridSortState>,
  key: string,
  multi = false,
): GridSortState[] {
  const existingIndex = current.findIndex((s) => s.key === key);
  if (existingIndex === -1) {
    const next: GridSortState = { key, direction: 'asc' };
    return multi ? [...current, next] : [next];
  }
  const existing = current[existingIndex];
  if (existing.direction === 'asc') {
    const next = multi ? [...current] : [{ key, direction: 'desc' as const }];
    if (multi) next[existingIndex] = { key, direction: 'desc' };
    return next;
  }
  return multi ? current.filter((s) => s.key !== key) : [];
}

export function formatGridFilterChip<T>(
  filter: GridFilterValue,
  col?: GridColumnBase<T>,
): string {
  const label = col?.title ?? filter.key;
  if (filter.operator === 'isEmpty') return `${label}: empty`;
  if (filter.operator === 'isNotEmpty') return `${label}: not empty`;

  if (filter.type === 'boolean') {
    return `${label}: ${filter.value === true || filter.value === 'true' ? 'Yes' : 'No'}`;
  }

  if (filter.type === 'select' && Array.isArray(filter.value)) {
    const optMap = new Map((col?.filterOptions ?? []).map((o) => [o.value, o.label]));
    const names = filter.value.map((v) => optMap.get(String(v)) ?? String(v));
    const shown = names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ');
    return `${label}: ${shown}`;
  }

  const formatDateStr = (val: unknown) => String(val ?? '').replace('T', ' ');
  if (filter.operator === 'between') {
    return `${label}: ${formatDateStr(filter.value)} – ${formatDateStr(filter.valueTo)}`;
  }

  const opSymbol: Partial<Record<GridFilterOperator, string>> = {
    contains: 'contains',
    notContains: 'not contains',
    equals: '=',
    notEquals: '≠',
    startsWith: 'starts with',
    endsWith: 'ends with',
    eq: '=',
    neq: '≠',
    gt: '>',
    gte: '≥',
    lt: '<',
    lte: '≤',
    before: '<',
    after: '>',
  };

  const opText = opSymbol[filter.operator] ?? filter.operator;
  return `${label} ${opText} ${formatDateStr(filter.value)}`;
}

export function computeGridSummary<T>(
  rows: ReadonlyArray<T>,
  col: GridColumnBase<T>,
): string {
  if (!col.summary) return '';
  if (typeof col.summary === 'function') {
    return String(col.summary(rows));
  }
  if (col.summary === 'count') {
    return rows.length.toLocaleString();
  }

  const nums: number[] = [];
  for (const row of rows) {
    const n = Number(getGridCellValue(row, col));
    if (Number.isFinite(n)) nums.push(n);
  }
  if (nums.length === 0) return '—';

  let result = 0;
  if (col.summary === 'sum') {
    result = nums.reduce((acc, n) => acc + n, 0);
  } else if (col.summary === 'avg') {
    result = nums.reduce((acc, n) => acc + n, 0) / nums.length;
  } else if (col.summary === 'min') {
    result = Math.min(...nums);
  } else if (col.summary === 'max') {
    result = Math.max(...nums);
  }

  if (col.format) return col.format(result, rows[0]);
  return Number.isInteger(result)
    ? result.toLocaleString()
    : result.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function computeGridStickyOffsets<T>(
  columns: ReadonlyArray<GridColumnBase<T>>,
  widths: Record<string, number>,
  options: { showSelect?: boolean; showExpand?: boolean } = {},
): Record<string, GridStickyOffset> {
  const result: Record<string, GridStickyOffset> = {};
  let leftCursor =
    (options.showExpand ? GRID_EXPAND_COL_WIDTH : 0) +
    (options.showSelect ? GRID_SELECT_COL_WIDTH : 0);

  let lastLeftKey: string | null = null;
  for (const col of columns) {
    if (col.sticky === 'left') {
      result[col.key] = { side: 'left', offset: leftCursor, isEdge: false };
      leftCursor += widths[col.key] ?? col.width ?? GRID_DEFAULT_COL_WIDTH;
      lastLeftKey = col.key;
    }
  }
  if (lastLeftKey) {
    result[lastLeftKey].isEdge = true;
  }

  let rightCursor = 0;
  let firstRightKey: string | null = null;
  for (let i = columns.length - 1; i >= 0; i--) {
    const col = columns[i];
    if (col.sticky === 'right') {
      result[col.key] = { side: 'right', offset: rightCursor, isEdge: false };
      rightCursor += widths[col.key] ?? col.width ?? GRID_DEFAULT_COL_WIDTH;
      firstRightKey = col.key;
    }
  }
  if (firstRightKey) {
    result[firstRightKey].isEdge = true;
  }

  return result;
}
