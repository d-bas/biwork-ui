export type ChartTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type SparklineVariant = 'line' | 'area' | 'bar' | 'winloss';
export type BarChartOrientation = 'vertical' | 'horizontal';

export interface ChartSeries {
  key: string;
  label: string;
  data: ReadonlyArray<number>;
  color?: string;
}

export interface ChartSlice {
  label: string;
  value: number;
  color?: string;
}

export const CHART_PALETTE: ReadonlyArray<string> = [
  'var(--bw-color-primary)',
  'var(--bw-color-success)',
  'var(--bw-color-warning)',
  'var(--bw-color-error)',
  'var(--bw-neutral-300)',
  'var(--bw-primary-100)',
  'var(--bw-success-200)',
  'var(--bw-warning-200)',
];

export function resolveChartToneColor(tone: ChartTone = 'primary'): string {
  switch (tone) {
    case 'success':
      return 'var(--bw-color-success)';
    case 'warning':
      return 'var(--bw-color-warning)';
    case 'error':
      return 'var(--bw-color-error)';
    case 'neutral':
      return 'var(--bw-neutral-300)';
    case 'primary':
    default:
      return 'var(--bw-color-primary)';
  }
}

export function getChartSeriesColor(index: number, customColor?: string): string {
  return customColor ?? CHART_PALETTE[index % CHART_PALETTE.length];
}

export interface NiceScale {
  min: number;
  max: number;
  ticks: number[];
}

export function computeNiceScale(values: ReadonlyArray<number>, tickCount = 4): NiceScale {
  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) {
    return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
  }
  const rawMin = Math.min(0, ...finite);
  const rawMax = Math.max(0, ...finite);
  const span = rawMax - rawMin || 1;
  const roughStep = span / Math.max(1, tickCount);
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const min = Math.floor(rawMin / step) * step;
  const max = Math.ceil(rawMax / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + step * 0.001; t += step) {
    ticks.push(Number(t.toFixed(6)));
  }
  return { min, max: max === min ? min + step : max, ticks };
}

export interface Point2D {
  x: number;
  y: number;
}

export function buildLinePath(points: ReadonlyArray<Point2D>, smooth = false): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (!smooth) {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function buildAreaPath(
  points: ReadonlyArray<Point2D>,
  baselineY: number,
  smooth = false,
): string {
  if (points.length === 0) return '';
  const line = buildLinePath(points, smooth);
  const first = points[0];
  const last = points[points.length - 1];
  return `${line} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
}

export interface SparklineGeometry {
  linePath: string;
  areaPath: string;
  points: Point2D[];
  bars: Array<{ x: number; y: number; width: number; height: number; positive: boolean }>;
  baselineY: number;
}

export function computeSparklineGeometry(
  data: ReadonlyArray<number>,
  width: number,
  height: number,
  padding = 2,
  smooth = true,
): SparklineGeometry {
  const finite = data.filter((n) => Number.isFinite(n));
  if (finite.length === 0 || width <= 0 || height <= 0) {
    return { linePath: '', areaPath: '', points: [], bars: [], baselineY: height };
  }

  const innerW = Math.max(1, width - padding * 2);
  const innerH = Math.max(1, height - padding * 2);
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  const span = max - min || 1;
  const zeroMin = Math.min(0, min);
  const zeroMax = Math.max(0, max);
  const zeroSpan = zeroMax - zeroMin || 1;

  const points: Point2D[] = finite.map((val, i) => {
    const x =
      finite.length === 1 ? padding + innerW / 2 : padding + (i / (finite.length - 1)) * innerW;
    const y = padding + innerH - ((val - min) / span) * innerH;
    return { x, y };
  });

  const baselineY = padding + innerH;
  const linePath = buildLinePath(points, smooth);
  const areaPath = buildAreaPath(points, baselineY, smooth);

  const barGap = finite.length > 1 ? Math.min(2, innerW / (finite.length * 4)) : 0;
  const barW = Math.max(1, (innerW - barGap * (finite.length - 1)) / finite.length);
  const zeroY = padding + innerH - ((0 - zeroMin) / zeroSpan) * innerH;

  const bars = finite.map((val, i) => {
    const valY = padding + innerH - ((val - zeroMin) / zeroSpan) * innerH;
    const top = Math.min(valY, zeroY);
    const h = Math.max(1.5, Math.abs(zeroY - valY));
    return {
      x: padding + i * (barW + barGap),
      y: top,
      width: barW,
      height: h,
      positive: val >= 0,
    };
  });

  return { linePath, areaPath, points, bars, baselineY };
}

export interface PieSliceGeometry {
  index: number;
  label: string;
  value: number;
  percent: number;
  color: string;
  path: string;
  midAngle: number;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): Point2D {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArcSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const clampedEnd = endAngle - startAngle >= 360 ? startAngle + 359.99 : endAngle;
  const largeArc = clampedEnd - startAngle > 180 ? 1 : 0;
  const oStart = polarToCartesian(cx, cy, outerR, startAngle);
  const oEnd = polarToCartesian(cx, cy, outerR, clampedEnd);

  if (innerR <= 0) {
    return [
      `M ${cx.toFixed(2)} ${cy.toFixed(2)}`,
      `L ${oStart.x.toFixed(2)} ${oStart.y.toFixed(2)}`,
      `A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 ${largeArc} 1 ${oEnd.x.toFixed(2)} ${oEnd.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  const iStart = polarToCartesian(cx, cy, innerR, clampedEnd);
  const iEnd = polarToCartesian(cx, cy, innerR, startAngle);
  return [
    `M ${oStart.x.toFixed(2)} ${oStart.y.toFixed(2)}`,
    `A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 ${largeArc} 1 ${oEnd.x.toFixed(2)} ${oEnd.y.toFixed(2)}`,
    `L ${iStart.x.toFixed(2)} ${iStart.y.toFixed(2)}`,
    `A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 ${largeArc} 0 ${iEnd.x.toFixed(2)} ${iEnd.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function computePieSlices(
  slices: ReadonlyArray<ChartSlice>,
  size: number,
  innerRatio = 0.62,
): PieSliceGeometry[] {
  const total = slices.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  if (total <= 0) return [];

  const cx = size / 2;
  const cy = size / 2;
  const outerR = Math.max(4, size / 2 - 4);
  const innerR = innerRatio > 0 ? outerR * Math.min(0.92, innerRatio) : 0;

  let cursor = 0;
  return slices.map((slice, index) => {
    const val = Math.max(0, slice.value);
    const angle = (val / total) * 360;
    const startAngle = cursor;
    const endAngle = cursor + angle;
    cursor = endAngle;
    return {
      index,
      label: slice.label,
      value: val,
      percent: (val / total) * 100,
      color: getChartSeriesColor(index, slice.color),
      path: describeArcSlice(cx, cy, outerR, innerR, startAngle, endAngle),
      midAngle: startAngle + angle / 2,
    };
  });
}

export interface GaugeGeometry {
  path: string;
  length: number;
  dashOffset: number;
  percent: number;
}

export function computeGaugeGeometry(
  value: number,
  min: number,
  max: number,
  size: number,
  strokeWidth: number,
  startAngle = -115,
  endAngle = 115,
): GaugeGeometry {
  const span = Math.max(1e-6, max - min);
  const pct = Math.max(0, Math.min(1, (value - min) / span));
  const r = Math.max(4, size / 2 - strokeWidth);
  const sweep = endAngle - startAngle;
  const isNearFullCircle = Math.abs(sweep) >= 260;
  const cx = size / 2;
  const cy = size / 2 + (!isNearFullCircle && Math.abs(startAngle) > 90 ? size * 0.08 : 0);

  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
  const path = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  const length = 2 * Math.PI * r * (Math.abs(sweep) / 360);
  return {
    path,
    length,
    dashOffset: length * (1 - pct),
    percent: pct * 100,
  };
}

export function formatCompactNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1)}k`;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export interface ChartTooltipPosition {
  left: number;
  top: number;
}

export interface ChartTooltipRect {
  left: number;
  top: number;
  width?: number;
  height?: number;
}

/**
 * Computes coordinates for a cursor-following chart tooltip, flipping
 * horizontally (right -> left) and vertically (above -> below) whenever it
 * would overflow EITHER the viewport OR the chart container's bounds (preventing
 * horizontal scrollbars when hovering rightmost bars/points).
 */
export function computeChartTooltipPosition(
  clientX: number,
  clientY: number,
  tooltipWidth = 184,
  tooltipHeight = 76,
  containerRect?: ChartTooltipRect | null,
  offset = 14,
  viewportMargin = 8,
): ChartTooltipPosition {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const cw = containerRect?.width;
  const ch = containerRect?.height;
  const hasW = containerRect != null && typeof cw === 'number' && cw > 0;
  const hasH = containerRect != null && typeof ch === 'number' && ch > 0;

  const minLeft = hasW
    ? Math.max(viewportMargin, containerRect.left + viewportMargin)
    : viewportMargin;
  const maxRight = hasW
    ? Math.min(vw - viewportMargin, containerRect.left + cw - viewportMargin)
    : vw - viewportMargin;

  let left = clientX + offset;
  if (left + tooltipWidth > maxRight) {
    left = clientX - tooltipWidth - offset;
  }
  const upperLeft = maxRight - tooltipWidth;
  left = upperLeft >= minLeft ? Math.max(minLeft, Math.min(left, upperLeft)) : minLeft;

  const minTop = hasH
    ? Math.max(viewportMargin, containerRect.top + viewportMargin)
    : viewportMargin;
  const maxBottom = hasH
    ? Math.min(vh - viewportMargin, containerRect.top + ch - viewportMargin)
    : vh - viewportMargin;

  let top = clientY - tooltipHeight - offset;
  if (top < minTop) {
    top = clientY + offset;
  }
  const upperTop = maxBottom - tooltipHeight;
  top = upperTop >= minTop ? Math.max(minTop, Math.min(top, upperTop)) : minTop;

  if (containerRect) {
    left -= containerRect.left;
    top -= containerRect.top;
  }

  return { left, top };
}
