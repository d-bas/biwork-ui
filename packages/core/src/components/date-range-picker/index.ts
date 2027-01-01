export interface DateRangeValue {
  start: string | null;
  end: string | null;
}

export interface DateRangePreset {
  id: string;
  label: string;
  getRange: (todayIso?: string) => DateRangeValue;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(iso?: string): Date {
  if (!iso) return new Date();
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function normalizeDateRange(value: DateRangeValue): DateRangeValue {
  const { start, end } = value;
  if (start && end && start > end) {
    return { start: end, end: start };
  }
  return { start: start || null, end: end || null };
}

export function getDefaultDateRangePresets(): DateRangePreset[] {
  return [
    {
      id: 'today',
      label: 'Today',
      getRange: (todayIso) => {
        const d = toIsoDate(parseIso(todayIso));
        return { start: d, end: d };
      },
    },
    {
      id: 'last_7_days',
      label: 'Last 7 days',
      getRange: (todayIso) => {
        const end = parseIso(todayIso);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        return { start: toIsoDate(start), end: toIsoDate(end) };
      },
    },
    {
      id: 'last_30_days',
      label: 'Last 30 days',
      getRange: (todayIso) => {
        const end = parseIso(todayIso);
        const start = new Date(end);
        start.setDate(end.getDate() - 29);
        return { start: toIsoDate(start), end: toIsoDate(end) };
      },
    },
    {
      id: 'this_month',
      label: 'This month',
      getRange: (todayIso) => {
        const now = parseIso(todayIso);
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return { start: toIsoDate(start), end: toIsoDate(end) };
      },
    },
    {
      id: 'last_month',
      label: 'Last month',
      getRange: (todayIso) => {
        const now = parseIso(todayIso);
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return { start: toIsoDate(start), end: toIsoDate(end) };
      },
    },
  ];
}
