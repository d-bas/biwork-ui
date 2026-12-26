import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  buildAreaPath,
  buildLinePath,
  computeChartTooltipPosition,
  computeNiceScale,
  formatCompactNumber,
  getChartSeriesColor,
  type ChartSeries,
  type Point2D,
} from '@biwork/core';

export interface LineChartProps {
  labels: ReadonlyArray<string>;
  series: ReadonlyArray<ChartSeries>;
  height?: number;
  smooth?: boolean;
  area?: boolean;
  showDots?: boolean;
  showGrid?: boolean;
  showLegend?: boolean;
  showAxes?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
}

export function LineChart({
  labels,
  series,
  height = 240,
  smooth = true,
  area = false,
  showDots = true,
  showGrid = true,
  showLegend = true,
  showAxes = true,
  formatValue = formatCompactNumber,
  className,
}: LineChartProps) {
  const baseId = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [svgWidth, setSvgWidth] = useState(520);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setSvgWidth(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = {
    top: 14,
    right: 16,
    bottom: showAxes ? 28 : 8,
    left: showAxes ? 44 : 8,
  };
  const plotW = svgWidth - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const scale = useMemo(
    () => computeNiceScale(series.flatMap((s) => s.data), 4),
    [series],
  );
  const span = scale.max - scale.min || 1;
  const count = Math.max(1, labels.length);
  const baselineY = pad.top + plotH;

  const xForIndex = (i: number) =>
    count === 1 ? pad.left + plotW / 2 : pad.left + (i / (count - 1)) * plotW;

  const seriesGeom = useMemo(
    () =>
      series.map((s, sIdx) => {
        const color = getChartSeriesColor(sIdx, s.color);
        const points: Point2D[] = labels.map((_, i) => ({
          x: xForIndex(i),
          y: pad.top + plotH - (((s.data[i] ?? 0) - scale.min) / span) * plotH,
        }));
        return {
          series: s,
          color,
          points,
          linePath: buildLinePath(points, smooth),
          areaPath: buildAreaPath(points, baselineY, smooth),
        };
      }),
    [series, labels, smooth, pad.left, pad.top, plotW, plotH, scale.min, span, baselineY],
  );

  const tooltipPos =
    hoveredIdx !== null && pointer
      ? computeChartTooltipPosition(
          pointer.x,
          pointer.y,
          tooltipRef.current?.offsetWidth || 168,
          tooltipRef.current?.offsetHeight || 76,
          wrapRef.current?.getBoundingClientRect(),
        )
      : null;

  return (
    <div className={className ? `bw-chart ${className}` : 'bw-chart'}>
      <div ref={wrapRef} className="bw-chart__svg-wrap" style={{ height }}>
        <svg
          className="bw-chart__svg"
          viewBox={`0 0 ${svgWidth} ${height}`}
          role="img"
          aria-label="Line chart"
          onMouseMove={(e) => setPointer({ x: e.clientX, y: e.clientY })}
          onMouseLeave={() => {
            setHoveredIdx(null);
            setPointer(null);
          }}
        >
          {area && (
            <defs>
              {seriesGeom.map((g, i) => (
                <linearGradient key={g.series.key} id={`${baseId}-g-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={g.color} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={g.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
            </defs>
          )}

          {/* Grid & Y labels */}
          {scale.ticks.map((tick) => {
            const y = pad.top + plotH - ((tick - scale.min) / span) * plotH;
            return (
              <g key={tick}>
                {showGrid && (
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={svgWidth - pad.right}
                    y2={y}
                    className="bw-chart__grid-line"
                  />
                )}
                {showAxes && (
                  <text
                    x={pad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="bw-chart__axis-label"
                  >
                    {formatValue(tick)}
                  </text>
                )}
              </g>
            );
          })}

          {showAxes && (
            <line
              x1={pad.left}
              y1={baselineY}
              x2={svgWidth - pad.right}
              y2={baselineY}
              className="bw-chart__axis-line"
            />
          )}

          {/* Crosshair */}
          {hoveredIdx !== null && (
            <line
              x1={xForIndex(hoveredIdx)}
              y1={pad.top}
              x2={xForIndex(hoveredIdx)}
              y2={baselineY}
              className="bw-chart__crosshair"
            />
          )}

          {/* Area & Line paths */}
          {seriesGeom.map((g, i) => (
            <g key={g.series.key}>
              {area && g.areaPath && (
                <path d={g.areaPath} fill={`url(#${baseId}-g-${i})`} />
              )}
              <path
                d={g.linePath}
                className="bw-chart__line"
                stroke={g.color}
                strokeWidth={2.25}
              />
              {(showDots || hoveredIdx !== null) &&
                g.points.map((pt, idx) =>
                  showDots || idx === hoveredIdx ? (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === hoveredIdx ? 4.5 : 3}
                      fill={g.color}
                      className="bw-chart__dot"
                    />
                  ) : null,
                )}
            </g>
          ))}

          {/* Hover capture columns & X labels */}
          {labels.map((label, i) => {
            const x = xForIndex(i);
            const bandW = plotW / Math.max(1, count - 1);
            return (
              <g key={label + i} onMouseEnter={() => setHoveredIdx(i)}>
                <rect
                  x={i === 0 ? pad.left : x - bandW / 2}
                  y={pad.top}
                  width={i === 0 || i === count - 1 ? bandW / 2 : bandW}
                  height={plotH}
                  fill="transparent"
                />
                {showAxes && (
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className="bw-chart__axis-label"
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && tooltipPos && (
          <div
            ref={tooltipRef}
            className="bw-chart__tooltip"
            style={{
              left: `${tooltipPos.left}px`,
              top: `${tooltipPos.top}px`,
            }}
          >
            <div className="bw-chart__tooltip-title">{labels[hoveredIdx]}</div>
            {seriesGeom.map((g) => (
              <div key={g.series.key} className="bw-chart__tooltip-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span
                    className="bw-chart__legend-dot"
                    style={{ backgroundColor: g.color }}
                  />
                  {g.series.label}
                </span>
                <span className="bw-chart__tooltip-val">
                  {formatValue(g.series.data[hoveredIdx] ?? 0)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showLegend && series.length > 1 && (
        <div className="bw-chart__legend">
          {seriesGeom.map((g) => (
            <span key={g.series.key} className="bw-chart__legend-item">
              <span className="bw-chart__legend-dot" style={{ backgroundColor: g.color }} />
              {g.series.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
