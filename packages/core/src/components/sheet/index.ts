import { cn } from '../../utils/index.js';

export type SheetSide = 'bottom' | 'top';
export type SheetSize = 'auto' | 'sm' | 'md' | 'lg' | 'full';

export function getSheetClasses(extraClass?: string): string {
  return cn('bw-sheet', extraClass);
}
