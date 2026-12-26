import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  computeChartTooltipPosition,
  computePieSlices,
  formatCompactNumber,
  type ChartSlice,
} from '@biwork/core';

export interface PieChartProps {
  data: ReadonlyArray<ChartSlice>;
  size?: number;
  /** `0` renders a solid pie; `0.55..0.75` renders a donut (default `0.62`). */
  innerRatio?: number;
  centerValue?: ReactNode;
  centerLabel?: ReactNode;
  showLegend?: boolean;
  legendPosition?: 'right' | 'bottom';
  formatValue?: (value: number) => string;
  className?: string;
}

export function PieChart({
  data,
  size = 180,
  innerRatio = 0.62,
  centerValue,
  centerLabel,
  showLegend = true,
  legendPosition = 'right',
  formatValue = formatCompactNumber,
  className,
}: PieChartProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const slices = useMemo(
    () => computePieSlices(data, size, innerRatio),
    [data, size, innerRatio],
  );
  const hovered = hoveredIdx !== null ? slices[hoveredIdx] : undefined;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const tooltipPos =
    hovered && pointer
      ? computeChartTooltipPosition(
          pointer.x,
          pointer.y,
          tooltipRef.current?.offsetWidth || 160,
          tooltipRef.current?.offsetHeight || 56,
          rootRef.current?.getBoundingClientRect(),
        )
      : null;

  return (
    <div
      ref={rootRef}
      className={className ? `bw-pie-chart ${className}` : 'bw-pie-chart'}
      data-legend-position={legendPosition}
    >
      <div className="bw-pie-chart__ring" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Pie chart"
          onMouseMove={(e) => setPointer({ x: e.clientX, y: e.clientY })}
          onMouseLeave={() => {
            setHoveredIdx(null);
            setPointer(null);
          }}
        >
          {slices.map((s) => (
            <path
              key={s.label + s.index}
              d={s.path}
              fill={s.color}
              stroke="var(--bw-color-surface)"
              strokeWidth={1.5}
              className="bw-pie-chart__slice"
              data-dimmed={hoveredIdx !== null && hoveredIdx !== s.index ? 'true' : undefined}
              onMouseEnter={() => setHoveredIdx(s.index)}
            />
          ))}
        </svg>

        {innerRatio > 0 && (
          <div className="bw-pie-chart__center">
            <span className="bw-pie-chart__center-value">
              {hovered ? `${hovered.percent.toFixed(1)}%` : (centerValue ?? formatValue(total))}
            </span>
            <span className="bw-pie-chart__center-label">
              {hovered ? hovered.label : (centerLabel ?? 'Total')}
            </span>
          </div>
        )}
      </div>

      {hovered && tooltipPos && (
        <div
          ref={tooltipRef}
          className="bw-chart__tooltip"
          style={{ left: `${tooltipPos.left}px`, top: `${tooltipPos.top}px` }}
        >
          <div className="bw-chart__tooltip-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="bw-chart__legend-dot" style={{ backgroundColor: hovered.color }} />
              {hovered.label}
            </span>
            <span className="bw-chart__tooltip-val">
              {formatValue(hovered.value)} ({hovered.percent.toFixed(1)}%)
            </span>
          </div>
        </div>
      )}

      {showLegend && (
        <div className="bw-chart__legend bw-chart__legend--vertical">
          {slices.map((s) => (
            <span
              key={s.label + s.index}
              className="bw-chart__legend-item"
              style={{
                cursor: 'pointer',
                opacity: hoveredIdx !== null && hoveredIdx !== s.index ? 0.5 : 1,
              }}
              onMouseEnter={() => setHoveredIdx(s.index)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <span className="bw-chart__legend-dot" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
              <span className="bw-chart__legend-value">
                {formatValue(s.value)} ({s.percent.toFixed(0)}%)
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
