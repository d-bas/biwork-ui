import { cn } from '../../utils/index.js';

export type PopoverRole = 'dialog' | 'region' | 'tooltip';

export function getPopoverClasses(extraClass?: string): string {
  return cn('bw-popover', extraClass);
}
