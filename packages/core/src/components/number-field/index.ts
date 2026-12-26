export function getDecimalPrecision(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const str = String(value);
  const expIndex = str.indexOf('e-');
  if (expIndex !== -1) {
    return parseInt(str.slice(expIndex + 2), 10);
  }
  const dotIndex = str.indexOf('.');
  return dotIndex === -1 ? 0 : str.length - dotIndex - 1;
}

export function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
}

/**
 * Adds a step delta without floating-point artifacts (e.g. `0.1 + 0.2 === 0.3`).
 */
export function stepNumberValue(
  current: number | null,
  direction: 1 | -1,
  options: { step?: number; min?: number; max?: number; precision?: number; multiplier?: number } = {},
): number {
  const { step = 1, min, max, precision, multiplier = 1 } = options;
  const delta = step * multiplier * direction;
  const base = current ?? (min !== undefined && direction === 1 ? min - delta : 0);
  const raw = base + delta;
  const digits =
    precision !== undefined
      ? precision
      : Math.max(getDecimalPrecision(base), getDecimalPrecision(step));
  const rounded = digits > 0 ? Number(raw.toFixed(digits)) : Math.round(raw);
  return clampNumber(rounded, min, max);
}

/**
 * Parses a raw user input string (supports `.` and `,` decimal separators) into a number or `null`.
 */
export function parseNumberInput(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatNumberValue(value: number | null | undefined, precision?: number): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  return precision !== undefined ? value.toFixed(precision) : String(value);
}

export function sanitizeNumberDraft(
  raw: string,
  options: { allowNegative?: boolean; allowDecimal?: boolean } = {},
): string {
  const { allowNegative = true, allowDecimal = true } = options;
  let cleaned = raw.replace(',', '.');
  let out = '';
  let hasDot = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if (ch === '-' && allowNegative && out.length === 0) {
      out += ch;
    } else if (ch === '.' && allowDecimal && !hasDot) {
      hasDot = true;
      out += ch;
    }
  }
  return out;
}
