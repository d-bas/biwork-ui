import { cn } from '../../utils/index.js';

export type FilterFieldType =
  | 'multiselect'
  | 'select'
  | 'text'
  | 'boolean'
  | 'date-range'
  | 'attributes';

export type FilterAttributeDataType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'date'
  | 'select'
  | 'multiselect';

export interface FilterOption {
  value: string;
  label: string;
  description?: string;
  /** Optional swatch color dot (e.g. for tags or categories). */
  color?: string;
  /** Optional item count displayed on the trailing side. */
  count?: number;
}

export interface FilterAttributeDef {
  id: string;
  label: string;
  dataType: FilterAttributeDataType;
  options?: ReadonlyArray<FilterOption>;
  unit?: string;
  groupLabel?: string;
}

export type FilterAttributeValue = ReadonlyArray<string> | string | number | boolean | null;

export interface FilterAttributeCriterion {
  id: string;
  attributeId: string;
  value: FilterAttributeValue;
}

export interface FilterFieldDef {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: ReadonlyArray<FilterOption>;
  attributes?: ReadonlyArray<FilterAttributeDef>;
  placeholder?: string;
}

export interface FilterDateRangeValue {
  from?: string | null;
  to?: string | null;
}

export type FilterFieldValue =
  | ReadonlyArray<string>
  | ReadonlyArray<FilterAttributeCriterion>
  | string
  | boolean
  | FilterDateRangeValue
  | null
  | undefined;

export type FilterValues = Record<string, FilterFieldValue>;

export interface FilterDialogLabels {
  title?: string;
  searchPlaceholder?: string;
  emptyOptions?: string;
  selectAll?: string;
  clearField?: string;
  resetAll?: string;
  cancel?: string;
  apply?: string;
  dateFrom?: string;
  dateTo?: string;
  any?: string;
  yes?: string;
  no?: string;
  addCondition?: string;
  attributePlaceholder?: string;
  valuePlaceholder?: string;
  removeCondition?: string;
  emptyConditions?: string;
}

export const DEFAULT_FILTER_DIALOG_LABELS: Required<FilterDialogLabels> = {
  title: 'Filters',
  searchPlaceholder: 'Search...',
  emptyOptions: 'No options found',
  selectAll: 'Select all',
  clearField: 'Clear',
  resetAll: 'Reset all',
  cancel: 'Cancel',
  apply: 'Apply',
  dateFrom: 'From',
  dateTo: 'To',
  any: 'Any',
  yes: 'Yes',
  no: 'No',
  addCondition: 'Add',
  attributePlaceholder: 'Characteristic',
  valuePlaceholder: 'Value',
  removeCondition: 'Remove condition',
  emptyConditions: 'Click "+" to add a characteristic filter.',
};

export function resolveFilterDialogLabels(
  labels?: FilterDialogLabels,
): Required<FilterDialogLabels> {
  return {
    ...DEFAULT_FILTER_DIALOG_LABELS,
    ...labels,
  };
}

export function getFilterDialogClasses(extraClass?: string): string {
  return cn('bw-filter-dialog', extraClass);
}

export function isAttributeCriterionFilled(c: FilterAttributeCriterion): boolean {
  if (!c.attributeId) return false;
  const v = c.value;
  if (v === null || v === undefined || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

export function countFilterFieldSelection(
  field: FilterFieldDef,
  value: FilterFieldValue,
): number {
  if (value == null) return 0;
  switch (field.type) {
    case 'multiselect':
      return Array.isArray(value) ? value.length : 0;
    case 'attributes':
      return Array.isArray(value)
        ? (value as ReadonlyArray<FilterAttributeCriterion>).filter(isAttributeCriterionFilled)
            .length
        : 0;
    case 'select':
    case 'text':
      return typeof value === 'string' && value.trim().length > 0 ? 1 : 0;
    case 'boolean':
      return typeof value === 'boolean' ? 1 : 0;
    case 'date-range': {
      if (typeof value !== 'object' || Array.isArray(value)) return 0;
      const range = value as FilterDateRangeValue;
      return (range.from ? 1 : 0) + (range.to ? 1 : 0);
    }
    default:
      return 0;
  }
}

export function isFilterFieldActive(field: FilterFieldDef, value: FilterFieldValue): boolean {
  return countFilterFieldSelection(field, value) > 0;
}

export function countActiveFilterFields(
  fields: ReadonlyArray<FilterFieldDef>,
  values: FilterValues,
): number {
  let count = 0;
  for (const f of fields) {
    if (isFilterFieldActive(f, values[f.id])) count += 1;
  }
  return count;
}

export function filterOptionsByQuery(
  options: ReadonlyArray<FilterOption> | undefined,
  query: string,
): FilterOption[] {
  if (!options?.length) return [];
  const q = query.trim().toLowerCase();
  if (!q) return [...options];
  return options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(q) ||
      (opt.description?.toLowerCase().includes(q) ?? false) ||
      opt.value.toLowerCase().includes(q),
  );
}

export function cloneFilterValues(values: FilterValues): FilterValues {
  const out: FilterValues = {};
  for (const [k, v] of Object.entries(values)) {
    if (Array.isArray(v)) {
      out[k] = v.map((item) => {
        if (item && typeof item === 'object' && 'attributeId' in item) {
          const c = item as FilterAttributeCriterion;
          return {
            ...c,
            value: Array.isArray(c.value) ? [...c.value] : c.value,
          };
        }
        return item;
      });
    } else if (v && typeof v === 'object') {
      out[k] = { ...(v as FilterDateRangeValue) };
    } else {
      out[k] = v;
    }
  }
  return out;
}
