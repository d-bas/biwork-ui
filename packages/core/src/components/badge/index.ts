import { cn } from '../../utils/index.js';

export type BadgeVariant = 'soft' | 'solid' | 'outline';
export type BadgeColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type BadgeShape = 'rounded' | 'pill';
export type BadgeAnchorPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export function getBadgeClasses(extraClass?: string): string {
  return cn('bw-badge', extraClass);
}

export function getBadgeAnchorClasses(extraClass?: string): string {
  return cn('bw-badge-anchor', extraClass);
}

export function formatBadgeCount(value: number | string | undefined, max = 99): string {
  if (value === undefined) return '';
  if (typeof value === 'number' && value > max) {
    return `${max}+`;
  }
  return String(value);
}
