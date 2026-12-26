import { cn } from '../../utils/index.js';

export type EmptyStateSize = 'sm' | 'md' | 'lg';
export type EmptyStateVariant = 'plain' | 'subtle' | 'bordered';
export type EmptyStateTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

export function getEmptyStateClasses(extraClass?: string): string {
  return cn('bw-empty-state', extraClass);
}
