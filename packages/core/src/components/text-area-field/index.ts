import { cn } from '../../utils/index.js';

export type TextAreaResize = 'none' | 'vertical' | 'horizontal' | 'both';

export function getTextAreaFieldClasses(extraClass?: string): string {
  return cn('bw-textarea-field', extraClass);
}
