import { cn } from '../../utils/index.js';

export function getCellSwitchClasses(extraClass?: string): string {
  return cn('bw-cell-switch', extraClass);
}
