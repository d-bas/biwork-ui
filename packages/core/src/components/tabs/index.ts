import { cn } from '../../utils/index.js';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsVariant = 'underline' | 'pill' | 'segmented';

export function getTabsClasses(extraClass?: string): string {
  return cn('bw-tabs', extraClass);
}

export function getTabClasses(extraClass?: string): string {
  return cn('bw-tab', extraClass);
}
