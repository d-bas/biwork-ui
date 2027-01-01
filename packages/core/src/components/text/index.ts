import { cn } from '../../utils/index.js';

export type TextDirection = 'auto' | 'ltr' | 'rtl';
export type TextElement = 'span' | 'p' | 'div' | 'strong' | 'em' | 'small' | 'label';

/**
 * Matches the first strong directional character per the Unicode Bidi Algorithm:
 * - Group 1: RTL scripts (Hebrew, Arabic, Syriac, Thaana, NKo, Samaritan, Mandaic)
 * - Group 2: LTR scripts (Latin, Greek, Cyrillic, Armenian, Indic, CJK, etc.)
 */
const STRONG_DIR_RE =
  /([\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u07C0-\u07FF\u0800-\u085F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF])|([A-Za-z\u00C0-\u02AF\u0370-\u052F\u0530-\u058F\u0900-\u1FFF\u2C00-\uD7FF])/;

/**
 * Detects whether a string should be rendered RTL or LTR based on its first
 * strong directional character. Returns `undefined` when the text contains no
 * strongly directional characters (e.g. empty strings, numbers, punctuation).
 */
export function detectTextDirection(text: string | null | undefined): 'ltr' | 'rtl' | undefined {
  if (!text) return undefined;
  const match = STRONG_DIR_RE.exec(text);
  if (!match) return undefined;
  return match[1] ? 'rtl' : 'ltr';
}

/**
 * Resolves the final HTML `dir` attribute value for the Text component.
 */
export function resolveTextDirection(
  dir: TextDirection = 'auto',
  text?: string | null,
): 'ltr' | 'rtl' | 'auto' {
  if (dir === 'ltr' || dir === 'rtl') return dir;
  return detectTextDirection(text) ?? 'auto';
}

export function getTextClasses(extraClass?: string): string {
  return cn('bw-text', extraClass);
}
