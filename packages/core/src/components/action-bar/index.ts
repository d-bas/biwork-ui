import { cn } from '../../utils/index.js';

export type ActionBarPlacement = 'inline' | 'sticky' | 'floating';
export type ActionBarVariant = 'surface' | 'inverse';

export function getActionBarClasses(extraClass?: string): string {
  return cn('bw-action-bar', extraClass);
}
