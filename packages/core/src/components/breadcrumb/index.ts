import { cn } from '../../utils/index.js';

export function getBreadcrumbClasses(extraClass?: string): string {
  return cn('bw-breadcrumb', extraClass);
}
