import { cn } from '../../utils/index.js';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'rounded' | 'square';
export type AvatarColor = 'primary' | 'neutral' | 'success' | 'warning' | 'error';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

export function getAvatarClasses(extraClass?: string): string {
  return cn('bw-avatar', extraClass);
}

export function getAvatarGroupClasses(extraClass?: string): string {
  return cn('bw-avatar-group', extraClass);
}

/** Extracts up to `maxChars` uppercase initials from a full name (Unicode-safe). */
export function getAvatarInitials(name?: string | null, maxChars = 2): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, maxChars).join('').toUpperCase();
  }
  return parts
    .slice(0, maxChars)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase();
}
