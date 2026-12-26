import { cn } from '../../utils/index.js';

export type TableVariant = 'default' | 'bordered' | 'minimal';
export type TableDensity = 'compact' | 'normal' | 'comfortable';
export type TableAlign = 'start' | 'center' | 'end';

export function getTableWrapClasses(extraClass?: string): string {
  return cn('bw-table-wrap', extraClass);
}

export function getTableClasses(extraClass?: string): string {
  return cn('bw-table', extraClass);
}
