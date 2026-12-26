/**
 * Shared class name helper (zero-dependency placeholder for future core utilities).
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Detects whether an element (or the document root) currently resolves to RTL
 * text direction (e.g. Hebrew `dir="rtl"`).
 */
export function isRtlElement(el?: Element | null): boolean {
  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') {
    return false;
  }
  const target = el ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!target) return false;
  return getComputedStyle(target).direction === 'rtl';
}
