import { cn } from '../../utils/index.js';

export type StatVariant = 'card' | 'soft' | 'accent' | 'plain';
export type StatTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';
export type StatTrend = 'up' | 'down' | 'flat';
export type StatSentiment = 'positive' | 'negative' | 'neutral';

export function getStatClasses(extraClass?: string): string {
  return cn('bw-stat', extraClass);
}

export function getStatGroupClasses(extraClass?: string): string {
  return cn('bw-stat-group', extraClass);
}

export function getStatSentiment(trend: StatTrend, invertTrend = false): StatSentiment {
  if (trend === 'flat') return 'neutral';
  const isGood = invertTrend ? trend === 'down' : trend === 'up';
  return isGood ? 'positive' : 'negative';
}

/**
 * Generates normalized SVG path strings for a compact inline sparkline.
 */
export function buildSparklinePaths(
  values: ReadonlyArray<number>,
  width = 88,
  height = 32,
  padY = 3,
): { line: string; area: string } | null {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerH = height - padY * 2;
  const stepX = width / (values.length - 1);

  const points = values.map((val, idx) => {
    const x = Number((idx * stepX).toFixed(2));
    const y = Number((height - padY - ((val - min) / span) * innerH).toFixed(2));
    return { x, y };
  });

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const last = points[points.length - 1]!;
  const area = `${line} L${last.x},${height} L0,${height} Z`;

  return { line, area };
}
