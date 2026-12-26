import { cn } from '../../utils/index.js';

export type CommandItemVariant = 'default' | 'danger';

export function getCommandClasses(extraClass?: string): string {
  return cn('bw-command', extraClass);
}

export function getCommandItemClasses(extraClass?: string): string {
  return cn('bw-command__item', extraClass);
}

/**
 * Case-insensitive substring matcher over an item's text label, description,
 * and optional search keywords.
 */
export function matchesCommandQuery(
  query: string,
  text: string,
  keywords?: string[],
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;

  if (text.toLowerCase().includes(needle)) return true;
  if (keywords && keywords.some((kw) => kw.toLowerCase().includes(needle))) {
    return true;
  }

  return false;
}
