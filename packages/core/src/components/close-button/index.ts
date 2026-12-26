import { cn } from '../../utils/index.js';

export type CloseButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type CloseButtonVariant = 'ghost' | 'subtle' | 'outline';
export type CloseButtonShape = 'rounded' | 'circle';
export type CloseButtonTone = 'neutral' | 'inherit';

export function getCloseButtonClasses(extraClass?: string): string {
  return cn('bw-close-button', extraClass);
}

/**
 * Converts remaining progress (`0..100`) to SVG `stroke-dashoffset`
 * for a ring with `pathLength="100"`.
 */
export function getCountdownDashOffset(progress: number): number {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  return 100 - clamped;
}
