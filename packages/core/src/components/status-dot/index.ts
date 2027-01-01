import { cn } from '../../utils/index.js';
import type { StatusTone } from '../status/index.js';

export type StatusDotTone = StatusTone;
export type StatusDotSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export function getStatusDotClasses(extraClass?: string): string {
  return cn('bw-status-dot', extraClass);
}

/**
 * Formats a numeric pixel size or leaves a named size preset for the `data-size` attribute.
 */
export function resolveStatusDotSize(size: StatusDotSize | number = 'md'): {
  dataSize?: StatusDotSize;
  cssSize?: string;
} {
  if (typeof size === 'number' && Number.isFinite(size) && size > 0) {
    return { cssSize: `${size}px` };
  }
  return { dataSize: typeof size === 'string' ? size : 'md' };
}
