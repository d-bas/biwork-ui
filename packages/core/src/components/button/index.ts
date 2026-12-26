import type { BiWorkSize } from '../../types/index.js';
import { cn } from '../../utils/index.js';

export type ButtonVariant =
  | 'secondary'
  | 'primary'
  | 'ghost'
  | 'link'
  | 'danger'
  | 'danger-outline';

export type ButtonColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export type ButtonType = 'button' | 'submit' | 'reset';

export interface ButtonBaseProps {
  variant?: ButtonVariant;
  /** Semantic palette color override (works across all variants). */
  color?: ButtonColor;
  size?: BiWorkSize;
  iconOnly?: boolean;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function getButtonClasses(extraClass?: string): string {
  return cn('bw-button', extraClass);
}

export function getButtonDataAttributes(props: ButtonBaseProps) {
  const isDisabled = Boolean(props.disabled || props.loading);
  return {
    'data-variant': props.variant ?? 'secondary',
    'data-color': props.color,
    'data-size': props.size ?? 'md',
    'data-icon-only': props.iconOnly ? 'true' : undefined,
    'data-loading': props.loading ? 'true' : undefined,
    'data-disabled': isDisabled ? 'true' : undefined,
    'data-full-width': props.fullWidth ? 'true' : undefined,
  } as const;
}
