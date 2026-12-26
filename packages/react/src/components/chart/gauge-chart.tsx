import { useMemo, type ReactNode } from 'react';
import { computeGaugeGeometry, resolveChartToneColor, type ChartTone } from '@biwork/core';

export interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  tone?: ChartTone;
  color?: string;
  label?: ReactNode;
  valueLabel?: ReactNode;
  /** Compact circular-like mode designed for table cells. */
  compact?: boolean;
  className?: string;
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  size = 136,
  strokeWidth = 10,
  tone = 'primary',
  color,
  label,
  valueLabel,
  compact = false,
  className,
}: GaugeChartProps) {
  const strokeColor = color ?? resolveChartToneColor(tone);
  const geom = useMemo(
    () =>
      computeGaugeGeometry(
        value,
        min,
        max,
        size,
        strokeWidth,
        compact ? -140 : -115,
        compact ? 140 : 115,
      ),
    [value, min, max, size, strokeWidth, compact],
  );

  return (
    <div
      className={className ? `bw-gauge-chart ${className}` : 'bw-gauge-chart'}
      data-compact={compact ? 'true' : undefined}
      style={{ width: size, height: compact ? size : size * 0.78 }}
      role="img"
      aria-label={`Gauge ${Math.round(geom.percent)}%`}
    >
      <svg width={size} height={compact ? size : size * 0.78} viewBox={`0 0 ${size} ${size}`}>
        <path
          d={geom.path}
          className="bw-gauge-chart__track"
          strokeWidth={strokeWidth}
        />
        <path
          d={geom.path}
          className="bw-gauge-chart__arc"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${geom.length} ${geom.length}`}
          strokeDashoffset={geom.dashOffset}
        />
      </svg>

      <div className="bw-gauge-chart__center">
        <span className="bw-gauge-chart__value">
          {valueLabel ?? `${Math.round(geom.percent)}%`}
        </span>
        {label != null && label !== false && !compact && (
          <span className="bw-gauge-chart__label">{label}</span>
        )}
      </div>
    </div>
  );
}
