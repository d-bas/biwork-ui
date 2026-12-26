import type { BiWorkSize } from '../../types/index.js';
import { cn } from '../../utils/index.js';

export type ToggleButtonOrientation = 'horizontal' | 'vertical';
export type ToggleButtonVariant = 'default' | 'solid' | 'ghost';
export type ToggleButtonColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export type ToggleButtonGroupValue = string | string[] | null;

export interface ToggleButtonBaseProps {
  /** Layout direction inside the button (`horizontal`: icon beside text, `vertical`: icon above text). */
  orientation?: ToggleButtonOrientation;
  variant?: ToggleButtonVariant;
  color?: ToggleButtonColor;
  size?: BiWorkSize;
  pressed?: boolean;
  iconOnly?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function getToggleButtonClasses(extraClass?: string): string {
  return cn('bw-toggle-button', extraClass);
}

export function getToggleButtonGroupClasses(extraClass?: string): string {
  return cn('bw-toggle-button-group', extraClass);
}

export function isToggleValueSelected(
  current: string | readonly string[] | null | undefined,
  value: string | undefined,
): boolean {
  if (value === undefined || current == null) return false;
  return Array.isArray(current) ? current.includes(value) : current === value;
}

export function nextToggleGroupValue(
  current: string | readonly string[] | null | undefined,
  value: string,
  multiple: boolean,
  allowEmpty?: boolean,
): ToggleButtonGroupValue {
  const canBeEmpty = allowEmpty ?? multiple;
  if (multiple) {
    const list = Array.isArray(current)
      ? [...current]
      : typeof current === 'string'
        ? [current]
        : [];
    const idx = list.indexOf(value);
    if (idx >= 0) {
      if (list.length === 1 && !canBeEmpty) {
        return list;
      }
      list.splice(idx, 1);
      return list;
    }
    list.push(value);
    return list;
  }

  if (current === value) {
    return canBeEmpty ? null : value;
  }
  return value;
}
