import { cn } from '../../utils/index.js';

export type MenuItemVariant = 'default' | 'danger';

export function getMenuClasses(extraClass?: string): string {
  return cn('bw-menu', extraClass);
}

export function getMenuItemClasses(extraClass?: string): string {
  return cn('bw-menu__item', extraClass);
}
