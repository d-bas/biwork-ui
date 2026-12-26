import { cn } from '../../utils/index.js';

export type CheckboxState = 'unchecked' | 'checked' | 'indeterminate';

export interface CheckboxGroupOption<T = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function getCheckboxClasses(extraClass?: string): string {
  return cn('bw-checkbox', extraClass);
}

export function getCheckboxState(checked: boolean, indeterminate: boolean): CheckboxState {
  if (indeterminate) return 'indeterminate';
  return checked ? 'checked' : 'unchecked';
}

/**
 * Advances a tri-state checkbox through: unchecked -> checked -> indeterminate -> unchecked.
 */
export function getNextTriState(current: CheckboxState): CheckboxState {
  if (current === 'unchecked') return 'checked';
  if (current === 'checked') return 'indeterminate';
  return 'unchecked';
}

/**
 * Computes the parent "Select All" checkbox state from a group's options and selected values.
 */
export function getCheckboxGroupState<T = string>(
  selectedValues: ReadonlyArray<T>,
  options: ReadonlyArray<CheckboxGroupOption<T>>,
): CheckboxState {
  const enabled = options.filter((opt) => !opt.disabled);
  if (enabled.length === 0) return 'unchecked';

  let selectedCount = 0;
  for (const opt of enabled) {
    if (selectedValues.includes(opt.value)) {
      selectedCount += 1;
    }
  }

  if (selectedCount === 0) return 'unchecked';
  if (selectedCount === enabled.length) return 'checked';
  return 'indeterminate';
}

/**
 * Toggles all enabled options in a group based on the current group state.
 */
export function toggleAllCheckboxGroup<T = string>(
  selectedValues: ReadonlyArray<T>,
  options: ReadonlyArray<CheckboxGroupOption<T>>,
): T[] {
  const state = getCheckboxGroupState(selectedValues, options);
  const enabledValues = options.filter((o) => !o.disabled).map((o) => o.value);
  const disabledSelected = options
    .filter((o) => o.disabled && selectedValues.includes(o.value))
    .map((o) => o.value);

  if (state === 'checked') {
    return disabledSelected;
  }
  return Array.from(new Set([...disabledSelected, ...enabledValues]));
}
