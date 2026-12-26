import { cn } from '../../utils/index.js';

export type SegmentedVariant = 'solid' | 'primary' | 'outline';
export type SegmentedOrientation = 'horizontal' | 'vertical';

export interface SegmentedOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  /** Icon name (used by Angular `bw-icon` or custom wrappers). */
  iconName?: string;
}

export function getSegmentedFieldClasses(extraClass?: string): string {
  return cn('bw-segmented-field', extraClass);
}
