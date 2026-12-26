import { cn } from '../../utils/index.js';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerVariant = 'solid' | 'dashed' | 'dotted';
export type DividerAlign = 'start' | 'center' | 'end';
export type DividerTone = 'subtle' | 'default' | 'strong';
export type DividerSpacing = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export function getDividerClasses(extraClass?: string): string {
  return cn('bw-divider', extraClass);
}
