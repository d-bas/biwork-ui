import { cn } from '../../utils/index.js';

export type OtpInputType = 'numeric' | 'alphanumeric' | 'alpha';
export type OtpVariant = 'default' | 'grouped';

export function getInputOtpClasses(extraClass?: string): string {
  return cn('bw-otp', extraClass);
}

/**
 * Strips characters disallowed by `type` from raw user input or pasted text.
 */
export function sanitizeOtpText(raw: string, type: OtpInputType): string {
  if (!raw) return '';
  if (type === 'numeric') return raw.replace(/\D+/g, '');
  if (type === 'alpha') return raw.replace(/[^a-zA-Z]+/g, '');
  return raw.replace(/[^a-zA-Z0-9]+/g, '');
}

/**
 * Converts a string value into a fixed-length array of single-character slots.
 */
export function splitOtpValue(value: string, length: number): string[] {
  const safeLen = Math.max(1, Math.floor(length));
  const chars = Array.from(value);
  return Array.from({ length: safeLen }, (_, idx) => chars[idx] ?? '');
}

/**
 * Applies pasted or multi-character input starting at `startIndex` (or `0` when
 * pasting a complete code).
 */
export function applyOtpPaste(
  currentSlots: ReadonlyArray<string>,
  startIndex: number,
  raw: string,
  type: OtpInputType,
): { slots: string[]; nextIndex: number; value: string } {
  const length = currentSlots.length;
  const clean = sanitizeOtpText(raw, type);
  const next = [...currentSlots];

  if (!clean) {
    return { slots: next, nextIndex: startIndex, value: next.join('') };
  }

  const origin = clean.length >= length ? 0 : startIndex;
  let cursor = origin;
  for (const ch of clean) {
    if (cursor >= length) break;
    next[cursor] = ch;
    cursor += 1;
  }

  return {
    slots: next,
    nextIndex: Math.min(cursor, length - 1),
    value: next.join(''),
  };
}
