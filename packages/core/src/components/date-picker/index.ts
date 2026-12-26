import type { CalendarRange } from '../calendar/index.js';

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
