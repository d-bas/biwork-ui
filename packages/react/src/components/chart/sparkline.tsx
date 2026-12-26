import { useId, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  computeChartTooltipPosition,
  computeSparklineGeometry,
  resolveChartToneColor,
  type ChartTone,
  type SparklineVariant,
} from '@biwork/core';

export interface SparklineProps {
  data: ReadonlyArray<number>;
  labels?: ReadonlyArray<string>;
  variant?: SparklineVariant;
  tone?: ChartTone;
  color?: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
  smooth?: boolean;
  showEndDot?: boolean;
  /** Enables interactive hover value tooltip and point highlight (default `true`). */
  interactive?: boolean;
  formatValue?: (value: number) => string;
  /** Optional formatted label rendered beside the sparkline (ideal for table cells). */
  valueLabel?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function Sparkline({
  data,
  labels,
  variant = 'line',
  tone = 'primary',
  color,
  width = 88,
  height = 24,
  strokeWidth = 1.75,
  smooth = true,
  showEndDot = true,
  interactive = true,
  formatValue = (v) => String(v),
  valueLabel,
  ariaLabel = 'Sparkline chart',
  className,
}: SparklineProps) {
  const gradId = `bw-spark-${useId().replace(/:/g, '')}`;
  const rootRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  const strokeColor = color ?? resolveChartToneColor(tone);
  const geom = useMemo(
    () => computeSparklineGeometry(data, width, height, 2, smooth),
    [data, width, height, smooth],
  );
  const lastPt = geom.points[geom.points.length - 1];
  const hoveredPt = hoveredIdx !== null ? geom.points[hoveredIdx] : undefined;
  const hoveredVal = hoveredIdx !== null ? data[hoveredIdx] : undefined;

  const handleMouseMove = (event: MouseEvent<SVGSVGElement>) => {
    if (!interactive || data.length === 0) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = event.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, relX / rect.width));
    const idx =
      variant === 'bar' || variant === 'winloss'
        ? Math.min(data.length - 1, Math.floor(ratio * data.length))
        : Math.round(ratio * Math.max(0, data.length - 1));
    setHoveredIdx(idx);
    setPointer({ x: event.clientX, y: event.clientY });
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
    setPointer(null);
  };

  const rootRect = rootRef.current?.getBoundingClientRect();
  const tooltipPos =
    interactive && hoveredIdx !== null && pointer
      ? computeChartTooltipPosition(
          pointer.x,
          pointer.y,
          tooltipRef.current?.offsetWidth || 72,
          tooltipRef.current?.offsetHeight || 28,
          rootRect ? { left: rootRect.left, top: rootRect.top } : null,
          10,
        )
      : null;

  return (
    <span
      ref={rootRef}
      className={className ? `bw-sparkline ${className}` : 'bw-sparkline'}
      role="img"
      aria-label={ariaLabel}
    >
      <svg
        ref={svgRef}
        className="bw-sparkline__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={interactive ? { cursor: 'crosshair' } : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {variant === 'area' && (
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
            </linearGradient>
          </defs>
        )}

        {(variant === 'line' || variant === 'area') && (
          <>
            {variant === 'area' && geom.areaPath && (
              <path d={geom.areaPath} fill={`url(#${gradId})`} />
            )}
            {geom.linePath && (
              <path
                d={geom.linePath}
                className="bw-chart__line"
                stroke={strokeColor}
                strokeWidth={strokeWidth}
              />
            )}
            {hoveredPt ? (
              <circle
                cx={hoveredPt.x}
                cy={hoveredPt.y}
                r={3.5}
                fill={strokeColor}
                stroke="var(--bw-color-surface)"
                strokeWidth={1.5}
              />
            ) : (
              showEndDot &&
              lastPt && (
                <circle
                  cx={lastPt.x}
                  cy={lastPt.y}
                  r={2.5}
                  fill={strokeColor}
                  stroke="var(--bw-color-surface)"
                  strokeWidth={1.2}
                />
              )
            )}
          </>
        )}

        {variant === 'bar' &&
          geom.bars.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.width}
              height={b.height}
              rx={1.5}
              fill={b.positive ? strokeColor : 'var(--bw-color-error)'}
              opacity={
                hoveredIdx !== null
                  ? i === hoveredIdx
                    ? 1
                    : 0.35
                  : i === geom.bars.length - 1
                    ? 1
                    : 0.72
              }
            />
          ))}

        {variant === 'winloss' &&
          geom.bars.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.positive ? 2 : height / 2 + 1}
              width={b.width}
              height={Math.max(2, height / 2 - 3)}
              rx={1}
              fill={b.positive ? 'var(--bw-color-success)' : 'var(--bw-color-error)'}
              opacity={hoveredIdx !== null ? (i === hoveredIdx ? 1 : 0.35) : 1}
            />
          ))}
      </svg>

      {hoveredVal !== undefined && tooltipPos && (
        <div
          ref={tooltipRef}
          className="bw-chart__tooltip"
          style={{
            left: `${tooltipPos.left}px`,
            top: `${tooltipPos.top}px`,
            padding: '0.25rem 0.4375rem',
          }}
        >
          {labels?.[hoveredIdx!] && (
            <span style={{ color: 'var(--bw-color-foreground-muted)', marginInlineEnd: '0.35rem' }}>
              {labels[hoveredIdx!]}:
            </span>
          )}
          <span className="bw-chart__tooltip-val">{formatValue(hoveredVal)}</span>
        </div>
      )}

      {valueLabel != null && valueLabel !== false && (
        <span className="bw-sparkline__value">{valueLabel}</span>
      )}
    </span>
  );
}
