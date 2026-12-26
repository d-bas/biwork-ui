import { cn } from '../../utils/index.js';

export type TooltipBubbleTone =
  | 'inverse'
  | 'surface'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error';

export type TooltipBubbleRole = 'tooltip' | 'status' | 'note';

export function getTooltipBubbleClasses(extraClass?: string): string {
  return cn('bw-tooltip-bubble', extraClass);
}
