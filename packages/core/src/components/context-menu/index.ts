import { cn } from '../../utils/index.js';

export function getContextMenuTriggerClasses(extraClass?: string): string {
  return cn('bw-context-menu__trigger', extraClass);
}
