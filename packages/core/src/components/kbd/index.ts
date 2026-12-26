import { cn } from '../../utils/index.js';

export type KbdSize = 'xs' | 'sm' | 'md';
export type KbdVariant = 'default' | 'subtle' | 'outline';

export function getKbdClasses(extraClass?: string): string {
  return cn('bw-kbd', extraClass);
}

export function getKbdGroupClasses(extraClass?: string): string {
  return cn('bw-kbd-group', extraClass);
}

/**
 * Splits a shortcut string such as `"Ctrl+Shift+P"` or `"Ctrl++"` into key tokens.
 */
export function parseShortcutKeys(shortcut: string): string[] {
  const trimmed = shortcut.trim();
  if (!trimmed) return [];
  if (trimmed === '+') return ['+'];

  const parts: string[] = [];
  let current = '';

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]!;
    if (ch === '+') {
      if (current.trim().length > 0) {
        parts.push(current.trim());
        current = '';
      } else if (parts.length > 0) {
        // Handle trailing/escaped literal `+` key (e.g. `"Ctrl++"`)
        parts.push('+');
      }
    } else {
      current += ch;
    }
  }

  if (current.trim().length > 0) {
    parts.push(current.trim());
  }

  return parts;
}
