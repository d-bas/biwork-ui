import { cn } from '../../utils/index.js';

export type FormLayout = 'vertical' | 'horizontal' | 'inline';
export type FormSpacing = 'sm' | 'md' | 'lg';
export type FieldsetVariant = 'plain' | 'bordered' | 'card' | 'subtle';
export type FieldsetLegendPosition = 'inside' | 'border';
export type FieldGroupOrientation = 'vertical' | 'horizontal' | 'grid';
export type FieldTipTone = 'muted' | 'info' | 'success' | 'warning';

export function getFormClasses(extraClass?: string): string {
  return cn('bw-form', extraClass);
}

export function getFieldsetClasses(extraClass?: string): string {
  return cn('bw-fieldset', extraClass);
}

export function getFieldGroupClasses(extraClass?: string): string {
  return cn('bw-field-group', extraClass);
}

export function getFieldLabelClasses(extraClass?: string): string {
  return cn('bw-field-label', extraClass);
}

export function getFieldTipClasses(extraClass?: string): string {
  return cn('bw-field-tip', extraClass);
}

export function getFieldErrorClasses(extraClass?: string): string {
  return cn('bw-field-error', extraClass);
}
