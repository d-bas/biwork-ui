export type SelectSearchMode = 'client' | 'remote';

export interface SelectLabels {
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  clearSelection?: string;
  /** Accessible remove label for selected chips; supports `{label}` placeholder. */
  removeOption?: string;
}

export const DEFAULT_SELECT_LABELS: Required<SelectLabels> = {
  placeholder: 'Select an option...',
  searchPlaceholder: 'Search...',
  emptyText: 'No options found',
  clearSelection: 'Clear selection',
  removeOption: 'Remove {label}',
};

export function resolveSelectLabels(labels?: SelectLabels): Required<SelectLabels> {
  return {
    ...DEFAULT_SELECT_LABELS,
    ...labels,
  };
}

export interface SelectOption<T = string> {
  value: T;
  label: string;
  description?: string;
  group?: string;
  disabled?: boolean;
}

export interface SelectOptionGroup<T = string> {
  label: string;
  options: SelectOption<T>[];
}

export type SelectRow<T = string> =
  | { kind: 'group'; key: string; label: string }
  | { kind: 'option'; key: string; option: SelectOption<T>; optionIndex: number };

/**
 * Normalizes flat options (with optional `.group`) into grouped rows suitable
 * for both rendering and `VirtualScroll`.
 */
export function buildSelectRows<T = string>(
  options: ReadonlyArray<SelectOption<T>>,
  query: string,
  searchMode: SelectSearchMode = 'client',
): SelectRow<T>[] {
  const normalizedQuery = searchMode === 'client' ? query.trim().toLowerCase() : '';

  const filtered = normalizedQuery
    ? options.filter((opt) => {
        const labelMatch = opt.label.toLowerCase().includes(normalizedQuery);
        const descMatch = opt.description?.toLowerCase().includes(normalizedQuery) ?? false;
        const valueMatch = String(opt.value).toLowerCase().includes(normalizedQuery);
        return labelMatch || descMatch || valueMatch;
      })
    : options;

  const ungrouped: SelectOption<T>[] = [];
  const grouped = new Map<string, SelectOption<T>[]>();

  for (const opt of filtered) {
    if (!opt.group) {
      ungrouped.push(opt);
    } else {
      const list = grouped.get(opt.group);
      if (list) list.push(opt);
      else grouped.set(opt.group, [opt]);
    }
  }

  const rows: SelectRow<T>[] = [];
  let optionIndex = 0;

  for (const opt of ungrouped) {
    rows.push({
      kind: 'option',
      key: `opt:${String(opt.value)}:${optionIndex}`,
      option: opt,
      optionIndex: optionIndex++,
    });
  }

  for (const [groupLabel, groupOptions] of grouped.entries()) {
    rows.push({ kind: 'group', key: `grp:${groupLabel}`, label: groupLabel });
    for (const opt of groupOptions) {
      rows.push({
        kind: 'option',
        key: `opt:${String(opt.value)}:${optionIndex}`,
        option: opt,
        optionIndex: optionIndex++,
      });
    }
  }

  return rows;
}

/** Finds the next enabled option row index in the given direction (`1` or `-1`). */
export function findNextEnabledRowIndex<T = string>(
  rows: ReadonlyArray<SelectRow<T>>,
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (rows.length === 0) return -1;
  let idx = currentIndex;
  for (let step = 0; step < rows.length; step++) {
    idx = (idx + direction + rows.length) % rows.length;
    const row = rows[idx];
    if (row.kind === 'option' && !row.option.disabled) {
      return idx;
    }
  }
  return -1;
}
