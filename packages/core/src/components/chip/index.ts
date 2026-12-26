import { cn } from '../../utils/index.js';

export type ChipVariant = 'soft' | 'outline' | 'solid';
export type ChipColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type ChipShape = 'pill' | 'rounded';

export function getChipClasses(extraClass?: string): string {
  return cn('bw-chip', extraClass);
}
