import { cn } from '../../utils/index.js';

export function getToastManagerClasses(extraClass?: string): string {
  return cn('bw-toast-manager', extraClass);
}
