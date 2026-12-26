import { cn } from '../../utils/index.js';

export type ProgressType = 'line' | 'circle';
export type ProgressColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export interface ProgressSegment {
  /** Value contribution (relative to `max`, default `100`). */
  value: number;
  /** Optional segment label (e.g. `"Preparing"`, `"Progressing"`). */
  label?: string;
  /** Optional palette color for this segment. */
  color?: ProgressColor;
  /** Optional stable key for rendering. */
  key?: string;
}

export interface NormalizedProgressSegment {
  key: string;
  label?: string;
  color: ProgressColor;
  /** Clamped visual width percentage so combined total never exceeds 100%. */
  widthPercent: number;
  /** Display percentage rounded to nearest integer. */
  displayPercent: number;
}

const DEFAULT_SEGMENT_COLORS: ProgressColor[] = [
  'warning',
  'primary',
  'success',
  'error',
  'neutral',
];

export function getProgressClasses(extraClass?: string): string {
  return cn('bw-progress', extraClass);
}

export function clampProgressPercent(value: number, max = 100): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}

export function normalizeProgressSegments(
  segments: ReadonlyArray<ProgressSegment>,
  max = 100,
): { items: NormalizedProgressSegment[]; totalPercent: number } {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  let remaining = 100;
  const items: NormalizedProgressSegment[] = [];

  segments.forEach((seg, index) => {
    const rawPct = clampProgressPercent(seg.value, safeMax);
    const widthPercent = Math.min(rawPct, remaining);
    remaining = Math.max(0, remaining - widthPercent);
    items.push({
      key: seg.key ?? `${seg.label ?? 'segment'}-${index}`,
      label: seg.label,
      color: seg.color ?? DEFAULT_SEGMENT_COLORS[index % DEFAULT_SEGMENT_COLORS.length],
      widthPercent,
      displayPercent: Math.round(rawPct),
    });
  });

  const totalPercent = Math.round(100 - remaining);
  return { items, totalPercent };
}

export function getProgressCircleMetrics(
  diameter: number,
  strokeWidth: number,
  percent: number,
): { radius: number; circumference: number; dashOffset: number } {
  const radius = Math.max(1, (diameter - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const dashOffset = circumference * (1 - clamped / 100);
  return { radius, circumference, dashOffset };
}
