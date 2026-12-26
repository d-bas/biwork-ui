import { cn } from '../../utils/index.js';

export function getCellSelectClasses(extraClass?: string): string {
  return cn('bw-cell-select', extraClass);
}
