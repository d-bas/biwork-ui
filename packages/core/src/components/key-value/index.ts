import { cn } from '../../utils/index.js';

export type KeyValueOrientation = 'vertical' | 'horizontal';
export type KeyValueGroupVariant = 'plain' | 'card' | 'bordered';
export type KeyValueColumns = 1 | 2 | 3 | 4 | 'auto';

export function getKeyValueGroupClasses(extraClass?: string): string {
  return cn('bw-kv-group', extraClass);
}

export function getKeyValueClasses(extraClass?: string): string {
  return cn('bw-kv', extraClass);
}
