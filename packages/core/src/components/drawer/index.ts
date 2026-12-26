import { cn } from '../../utils/index.js';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export function getDrawerClasses(extraClass?: string): string {
  return cn('bw-drawer', extraClass);
}
