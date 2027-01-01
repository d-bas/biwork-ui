import { cn } from '../../utils/index.js';
import type { ChipColor, ChipShape, ChipVariant } from '../chip/index.js';

export type FilterBarSurface = 'plain' | 'subtle';

export interface FilterBarItem {
  /** Unique filter key returned when the chip is dismissed. */
  id: string;
  /** Optional filter field/dimension label (e.g. `"Status"`, `"Tags"`). */
  label?: string;
  /** Human-readable active filter value (e.g. `"Active"`, `"VIP"`). */
  value: string;
  /** Optional per-chip color override. */
  color?: ChipColor;
  /** Optional per-chip variant override. */
  variant?: ChipVariant;
  /** Disables dismissing this specific chip. */
  disabled?: boolean;
}

export interface FilterBarLabels {
  /** Prefix label shown before the chip list when `showLabel` is enabled. */
  title?: string;
  /** Text for the clear-all action button. */
  clearAll?: string;
  /** Accessible aria-label template for each chip's remove button (`{label}` placeholder). */
  removeItem?: string;
}

export const DEFAULT_FILTER_BAR_LABELS: Required<FilterBarLabels> = {
  title: 'Active filters',
  clearAll: 'Clear all',
  removeItem: 'Remove {label}',
};

export function resolveFilterBarLabels(labels?: FilterBarLabels): Required<FilterBarLabels> {
  return {
    ...DEFAULT_FILTER_BAR_LABELS,
    ...labels,
  };
}

export function formatFilterBarRemoveLabel(item: FilterBarItem, labels?: FilterBarLabels): string {
  const resolved = resolveFilterBarLabels(labels);
  const text = item.label ? `${item.label}: ${item.value}` : item.value;
  return resolved.removeItem.replace('{label}', text);
}

export function getFilterBarClasses(extraClass?: string): string {
  return cn('bw-filter-bar', extraClass);
}

export type FilterBarChipShape = ChipShape;
