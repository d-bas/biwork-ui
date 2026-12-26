import type { BiWorkSize } from '../../types/index.js';
import { cn } from '../../utils/index.js';

export type ListVariant = 'default' | 'bordered' | 'plain';
export type ListSize = BiWorkSize;
export type ListStickyVariant = 'header' | 'item';

export function getListClasses(extraClass?: string): string {
  return cn('bw-list', extraClass);
}

export function getListItemClasses(extraClass?: string): string {
  return cn('bw-list-item', extraClass);
}

export function getListStickyClasses(extraClass?: string): string {
  return cn('bw-list-sticky', extraClass);
}

export function getListDividerClasses(extraClass?: string): string {
  return cn('bw-list-divider', extraClass);
}

export function getListVerticalDividerClasses(extraClass?: string): string {
  return cn('bw-list-vertical-divider', extraClass);
}
