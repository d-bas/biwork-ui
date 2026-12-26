import { cn } from '../../utils/index.js';

export type RadioGroupOrientation = 'vertical' | 'horizontal' | 'grid';
export type RadioGroupVariant = 'default' | 'card';

export interface RadioOption<T = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function getRadioGroupClasses(extraClass?: string): string {
  return cn('bw-radio-group', extraClass);
}
