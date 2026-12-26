import { cn } from '../../utils/index.js';

export type InlineSelectVariant = 'ghost' | 'underline' | 'soft' | 'plain';
export type InlineSelectTone = 'default' | 'primary' | 'muted';
export type InlineSelectSize = 'inherit' | 'sm' | 'md' | 'lg';

export function getInlineSelectClasses(extraClass?: string): string {
  return cn('bw-inline-select', extraClass);
}
