import { cn } from '../../utils/index.js';

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'neutral';
export type StatusVariant = 'soft' | 'dot' | 'outline' | 'plain';
export type StatusSize = 'sm' | 'md';

export function getStatusClasses(extraClass?: string): string {
  return cn('bw-status', extraClass);
}
