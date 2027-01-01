import { toISODate, type CalendarRange } from '../calendar/index.js';

export type DatePickerValidationReason =
  | 'invalid_format'
  | 'invalid_date'
  | 'invalid_time'
  | 'out_of_range'
  | 'disabled_date';

export interface ParsePickerInputOptions {
  showTime?: boolean;
  minDate?: string | Date;
  maxDate?: string | Date;
  disabledDates?: ReadonlyArray<string | Date>;
}

export interface ParsePickerInputResult {
  valid: boolean;
  date: string | null;
  time?: string | null;
  reason?: DatePickerValidationReason;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/;

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/**
 * Strictly parses keyboard-entered date (or date-time) strings in ISO format
 * (`YYYY-MM-DD` or `YYYY-MM-DD HH:mm`) and validates calendar validity,
 * `minDate` / `maxDate` bounds, and `disabledDates`.
 */
export function parsePickerInput(
  raw: string,
  options: ParsePickerInputOptions = {},
): ParsePickerInputResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, date: null, time: null };
  }

  let year: number;
  let month: number;
  let day: number;
  let nextTime: string | undefined;

  if (options.showTime) {
    const dtMatch = trimmed.match(ISO_DATETIME_RE);
    const dMatch = trimmed.match(ISO_DATE_RE);
    if (dtMatch) {
      year = Number(dtMatch[1]);
      month = Number(dtMatch[2]);
      day = Number(dtMatch[3]);
      const hours = Number(dtMatch[4]);
      const minutes = Number(dtMatch[5]);
      if (!isValidCalendarDate(year, month, day)) {
        return { valid: false, date: null, reason: 'invalid_date' };
      }
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return { valid: false, date: null, reason: 'invalid_time' };
      }
      nextTime = `${dtMatch[4]}:${dtMatch[5]}`;
    } else if (dMatch) {
      year = Number(dMatch[1]);
      month = Number(dMatch[2]);
      day = Number(dMatch[3]);
      if (!isValidCalendarDate(year, month, day)) {
        return { valid: false, date: null, reason: 'invalid_date' };
      }
    } else {
      return { valid: false, date: null, reason: 'invalid_format' };
    }
  } else {
    const dMatch = trimmed.match(ISO_DATE_RE);
    if (!dMatch) {
      return { valid: false, date: null, reason: 'invalid_format' };
    }
    year = Number(dMatch[1]);
    month = Number(dMatch[2]);
    day = Number(dMatch[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return { valid: false, date: null, reason: 'invalid_date' };
    }
  }

  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  if (options.minDate != null) {
    const minIso = toISODate(options.minDate);
    if (iso < minIso) {
      return { valid: false, date: null, reason: 'out_of_range' };
    }
  }
  if (options.maxDate != null) {
    const maxIso = toISODate(options.maxDate);
    if (iso > maxIso) {
      return { valid: false, date: null, reason: 'out_of_range' };
    }
  }
  if (options.disabledDates?.length) {
    const disabledSet = new Set(options.disabledDates.map((d) => toISODate(d)));
    if (disabledSet.has(iso)) {
      return { valid: false, date: null, reason: 'disabled_date' };
    }
  }

  return nextTime !== undefined
    ? { valid: true, date: iso, time: nextTime }
    : { valid: true, date: iso };
}

export function getDatePickerValidationMessage(
  reason: DatePickerValidationReason,
  showTime = false,
): string {
  switch (reason) {
    case 'invalid_time':
      return 'Enter a valid time (HH:mm)';
    case 'invalid_date':
      return 'Enter a valid calendar date';
    case 'out_of_range':
      return 'Date is outside the allowed range';
    case 'disabled_date':
      return 'This date is unavailable';
    case 'invalid_format':
    default:
      return showTime
        ? 'Enter a valid date and time (YYYY-MM-DD HH:mm)'
        : 'Enter a valid date (YYYY-MM-DD)';
  }
}

export function formatPickerRange(
  range: CalendarRange | null | undefined,
  separator = ' — ',
): string {
  if (!range || (!range.start && !range.end)) return '';
  if (range.start && range.end) return `${range.start}${separator}${range.end}`;
  return range.start ?? range.end ?? '';
}

export function formatPickerDateTime(
  date: string | null | undefined,
  time: string | null | undefined,
  showTime: boolean,
): string {
  if (!date) return '';
  if (showTime && time) return `${date} ${time}`;
  return date;
}
