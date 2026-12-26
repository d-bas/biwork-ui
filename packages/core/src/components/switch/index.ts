import { cn } from '../../utils/index.js';

export type SwitchColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type SwitchLabelPosition = 'right' | 'left';

export function getSwitchClasses(extraClass?: string): string {
  return cn('bw-switch', extraClass);
}
