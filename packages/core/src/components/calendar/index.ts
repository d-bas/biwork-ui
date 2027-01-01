import { cn } from '../../utils/index.js';

export type CalendarMode = 'single' | 'range';
export type CalendarView = 'days' | 'months' | 'years';
export type CalendarWeekStart = 0 | 1; // 0 = Sun..Sat, 1 = Mon..Sun
export type CalendarStatus = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface CalendarRange {
  start: string | null;
  end: string | null;
}

export interface CalendarDot {
  /** Semantic token (`success | warning | error | info | neutral`) or any CSS color. */
  color: CalendarStatus | string;
  /** Tooltip text for this dot. */
  label?: string;
}

export interface CalendarLegendItem {
  color: CalendarStatus | string;
  label: string;
}

export interface CalendarLabels {
  previousMonth?: string;
  nextMonth?: string;
  previousYear?: string;
  nextYear?: string;
  previousYears?: string;
  nextYears?: string;
  selectMonth?: string;
  selectYear?: string;
  clearDate?: string;
}

export const DEFAULT_CALENDAR_LABELS: Required<CalendarLabels> = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous years',
  nextYears: 'Next years',
  selectMonth: 'Select month',
  selectYear: 'Select year',
  clearDate: 'Clear date',
};

export function resolveCalendarLabels(labels?: CalendarLabels): Required<CalendarLabels> {
  return {
    ...DEFAULT_CALENDAR_LABELS,
    ...labels,
  };
}

export interface CalendarTimeRange {
  /** Inclusive start time in `"HH:mm"` format. */
  start: string;
  /** Inclusive end time in `"HH:mm"` format. */
  end: string;
}

export interface CalendarDayMeta {
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

export interface CalendarTimeSlot {
  value: string;
  minutes: number;
  disabled: boolean;
}

const KNOWN_STATUS_COLORS = new Set(['success', 'warning', 'error', 'info', 'primary', 'neutral']);

export function isSemanticCalendarColor(color: string): boolean {
  return KNOWN_STATUS_COLORS.has(color);
}

export function getCalendarClasses(extraClass?: string): string {
  return cn('bw-calendar', extraClass);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Local timezone-safe `"YYYY-MM-DD"` formatter. */
export function formatISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function toISODate(input: string | Date): string {
  if (typeof input === 'string') return input.slice(0, 10);
  return formatISODate(input);
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

/** Always returns 42 day cells (6 aligned weeks). */
export function getMonthGrid(
  year: number,
  monthIndex: number,
  weekStartsOn: CalendarWeekStart = 1,
): CalendarDayMeta[] {
  const todayIso = formatISODate(new Date());
  const first = new Date(year, monthIndex, 1);
  const firstDayOfWeek = first.getDay(); // 0=Sun..6=Sat
  const offset = (firstDayOfWeek - weekStartsOn + 7) % 7;

  const cells: CalendarDayMeta[] = [];
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(year, monthIndex, 1 - offset + i);
    const iso = formatISODate(date);
    cells.push({
      iso,
      day: date.getDate(),
      inMonth: date.getMonth() === monthIndex,
      isToday: iso === todayIso,
    });
  }
  return cells;
}

export function getWeekdayLabels(weekStartsOn: CalendarWeekStart = 1, locale = 'en-US'): string[] {
  // 2024-01-07 is a Sunday
  const baseSunday = new Date(2024, 0, 7);
  // Hebrew `short` weekday names overflow narrow day columns; use `narrow`.
  const isHebrew = locale.toLowerCase().startsWith('he');
  const fmt = new Intl.DateTimeFormat(locale, { weekday: isHebrew ? 'narrow' : 'short' });
  const labels: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(baseSunday);
    d.setDate(baseSunday.getDate() + ((weekStartsOn + i) % 7));
    labels.push(fmt.format(d));
  }
  return labels;
}

export function getMonthTitle(year: number, monthIndex: number, locale = 'en-US'): string {
  const d = new Date(year, monthIndex, 1);
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
}

export function getMonthName(monthIndex: number, locale = 'en-US', format: 'long' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat(locale, { month: format }).format(new Date(2024, monthIndex, 1));
}

export function getMonthLabels(locale = 'en-US'): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short' });
  return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(2024, m, 1)));
}

/** Returns a 12-year block containing `year` (e.g. `2020..2031`). */
export function getYearRange(year: number): number[] {
  const start = Math.floor(year / 12) * 12;
  return Array.from({ length: 12 }, (_, i) => start + i);
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.floor(totalMinutes)));
  return `${pad2(Math.floor(clamped / 60))}:${pad2(clamped % 60)}`;
}

export function isTimeInBlockedRanges(
  minutes: number,
  disabledRanges?: ReadonlyArray<CalendarTimeRange>,
): boolean {
  if (!disabledRanges || disabledRanges.length === 0) return false;
  return disabledRanges.some((range) => {
    const start = parseTimeToMinutes(range.start);
    const end = parseTimeToMinutes(range.end);
    return minutes >= start && minutes <= end;
  });
}

export function buildTimeSlots(
  stepMinutes = 30,
  disabledRanges?: ReadonlyArray<CalendarTimeRange>,
  timeOptions?: ReadonlyArray<string>,
): CalendarTimeSlot[] {
  if (timeOptions && timeOptions.length > 0) {
    return timeOptions.map((raw) => {
      const minutes = parseTimeToMinutes(raw);
      return {
        value: raw,
        minutes,
        disabled: isTimeInBlockedRanges(minutes, disabledRanges),
      };
    });
  }

  const safeStep = Math.max(5, Math.min(180, Math.floor(stepMinutes || 30)));
  const slots: CalendarTimeSlot[] = [];
  for (let minutes = 0; minutes < 24 * 60; minutes += safeStep) {
    slots.push({
      value: formatMinutesToTime(minutes),
      minutes,
      disabled: isTimeInBlockedRanges(minutes, disabledRanges),
    });
  }
  return slots;
}
