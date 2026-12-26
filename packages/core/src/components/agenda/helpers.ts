import { cn } from '../../utils/index.js';
import type { AgendaDragPayload, AgendaEvent, AgendaView } from './types.js';

export const AGENDA_DND_MIME = 'application/x-biwork-agenda';

export function getAgendaClasses(extraClass?: string): string {
  return cn('bw-agenda', extraClass);
}

export function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function addDays(iso: string, delta: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + delta);
  return toIsoDate(d);
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h)) return 0;
  return Math.max(0, Math.min(24 * 60, h * 60 + (Number.isFinite(m) ? m : 0)));
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(totalMinutes)));
  return `${pad2(Math.floor(clamped / 60))}:${pad2(clamped % 60)}`;
}

export function formatHourLabel(hour: number): string {
  return `${pad2(hour)}:00`;
}

export function getWeekDates(anchorIso: string, weekStartsOn: 0 | 1 = 1): string[] {
  const d = parseIsoDate(anchorIso);
  const dow = d.getDay(); // 0=Sun..6=Sat
  const diff = (dow - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - diff);
  const result: string[] = [];
  for (let i = 0; i < 7; i++) {
    result.push(toIsoDate(d));
    d.setDate(d.getDate() + 1);
  }
  return result;
}

export function getMonthGridDates(anchorIso: string, weekStartsOn: 0 | 1 = 1): Array<{ iso: string; inMonth: boolean }> {
  const anchor = parseIsoDate(anchorIso);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startDow = firstOfMonth.getDay();
  const lead = (startDow - weekStartsOn + 7) % 7;
  const cursor = new Date(year, month, 1 - lead);

  const cells: Array<{ iso: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    cells.push({
      iso: toIsoDate(cursor),
      inMonth: cursor.getMonth() === month,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

export function navigateAgendaDate(anchorIso: string, view: AgendaView, dir: -1 | 1): string {
  if (view === 'day') return addDays(anchorIso, dir);
  if (view === 'week' || view === 'list') return addDays(anchorIso, dir * 7);
  const d = parseIsoDate(anchorIso);
  d.setMonth(d.getMonth() + dir);
  return toIsoDate(d);
}

export function formatAgendaPeriodLabel(
  anchorIso: string,
  view: AgendaView,
  locale = 'en-US',
): string {
  const d = parseIsoDate(anchorIso);
  if (view === 'day') {
    return d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  }
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
}

export function formatDayShort(iso: string, locale = 'en-US'): { weekday: string; day: number } {
  const d = parseIsoDate(iso);
  return {
    weekday: d.toLocaleDateString(locale, { weekday: 'short' }),
    day: d.getDate(),
  };
}

export interface PositionedAgendaEvent {
  event: AgendaEvent;
  topPx: number;
  heightPx: number;
  column: number;
  columns: number;
}

/**
 * Computes non-overlapping vertical layout lanes for concurrent events on the same day.
 */
export function layoutDayEvents(
  events: ReadonlyArray<AgendaEvent>,
  startHour: number,
  endHour: number,
  hourHeight: number,
): PositionedAgendaEvent[] {
  const minMin = startHour * 60;
  const maxMin = endHour * 60;

  const sorted = [...events]
    .map((event) => {
      const s = Math.max(minMin, timeToMinutes(event.startTime));
      const e = Math.max(s + 20, Math.min(maxMin, timeToMinutes(event.endTime)));
      return { event, start: s, end: e };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const laneEnds: number[] = [];
  const items: Array<{ event: AgendaEvent; start: number; end: number; lane: number }> = [];

  for (const item of sorted) {
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.end);
    } else {
      laneEnds[lane] = item.end;
    }
    items.push({ ...item, lane });
  }

  return items.map((item) => {
    const overlapping = items.filter((other) => other.start < item.end && other.end > item.start);
    const maxLane = Math.max(...overlapping.map((o) => o.lane));
    return {
      event: item.event,
      topPx: ((item.start - minMin) / 60) * hourHeight,
      heightPx: Math.max(28, ((item.end - item.start) / 60) * hourHeight),
      column: item.lane,
      columns: maxLane + 1,
    };
  });
}

export function canAcceptParticipant(event: AgendaEvent, participantId: string): boolean {
  const list = event.participants ?? [];
  if (list.some((p) => p.id === participantId)) return false;
  if (event.maxParticipants !== undefined && list.length >= event.maxParticipants) return false;
  return true;
}

export function serializeAgendaDrag(payload: AgendaDragPayload): string {
  return JSON.stringify(payload);
}

export function parseAgendaDrag(raw: string | null | undefined): AgendaDragPayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AgendaDragPayload>;
    if (parsed.type === 'event' && typeof parsed.eventId === 'string') {
      return { type: 'event', eventId: parsed.eventId };
    }
    if (parsed.type === 'participant' && typeof parsed.participantId === 'string') {
      return {
        type: 'participant',
        participantId: parsed.participantId,
        fromEventId: typeof parsed.fromEventId === 'string' ? parsed.fromEventId : null,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function moveEventTiming(
  event: AgendaEvent,
  nextDate: string,
  nextStartMinutes: number,
  minHour = 0,
  maxHour = 24,
): { date: string; startTime: string; endTime: string } {
  const duration = Math.max(15, timeToMinutes(event.endTime) - timeToMinutes(event.startTime));
  const minStart = minHour * 60;
  const maxStart = Math.max(minStart, maxHour * 60 - duration);
  const clampedStart = Math.max(minStart, Math.min(maxStart, nextStartMinutes));
  return {
    date: nextDate,
    startTime: minutesToTime(clampedStart),
    endTime: minutesToTime(clampedStart + duration),
  };
}
