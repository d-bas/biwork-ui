import { cn } from '../../utils/index.js';

export type AlertTone = 'info' | 'success' | 'warning' | 'error' | 'neutral';
export type AlertVariant = 'soft' | 'outline' | 'accent' | 'solid';
export type AlertSize = 'sm' | 'md';

export function getAlertClasses(extraClass?: string): string {
  return cn('bw-alert', extraClass);
}

export function getAlertRole(tone: AlertTone): 'alert' | 'status' {
  return tone === 'error' || tone === 'warning' ? 'alert' : 'status';
}
