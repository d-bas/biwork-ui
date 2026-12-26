import { cn } from '../../utils/index.js';

export type TooltipTrigger = 'hover' | 'focus' | 'click';

export function getTooltipTriggerClasses(extraClass?: string): string {
  return cn('bw-tooltip__trigger', extraClass);
}

export function getTooltipBubbleWrapperClasses(extraClass?: string): string {
  return cn('bw-tooltip__bubble', extraClass);
}
