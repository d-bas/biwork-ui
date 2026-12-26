import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeChartTooltipPosition,
  computeNiceScale,
  formatCompactNumber,
  getChartSeriesColor,
  type BarChartOrientation,
  type ChartSeries,
} from '@biwork/core';

export interface BarChartProps {
  labels: ReadonlyArray<string>;
  series: ReadonlyArray<ChartSeries>;
  orientation?: BarChartOrientation;
  stacked?: boolean;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showAxes?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
}

export function BarChart({
  labels,
  series,
  orientation = 'vertical',
  stacked = false,
  height = 240,
  showGrid = true,
  showLegend = true,
  showAxes = true,
  formatValue = formatCompactNumber,
  className,
}: BarChartProps) {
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
    left: showAxes ? (orientation === 'horizontal' ? 76 : 42) : 8,
  };
  const plotW = svgWidth - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const scale = useMemo(() => {
    if (stacked) {
      const totals = labels.map((_, i) =>
        series.reduce((sum, s) => sum + Math.max(0, s.data[i] ?? 0), 0),
      );
      return computeNiceScale(totals, 4);
    }
    const allVals = series.flatMap((s) => s.data);
    return computeNiceScale(allVals, 4);
  }, [labels, series, stacked]);

  const span = scale.max - scale.min || 1;
  const catCount = Math.max(1, labels.length);
  const seriesCount = Math.max(1, series.length);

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
          aria-label="Bar chart"
          onMouseMove={(e) => setPointer({ x: e.clientX, y: e.clientY })}
          onMouseLeave={() => {
            setHoveredIdx(null);
            setPointer(null);
          }}
        >
          {orientation === 'vertical' ? (
            <>
              {/* Grid lines & Y ticks */}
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
                  y1={pad.top + plotH}
                  x2={svgWidth - pad.right}
                  y2={pad.top + plotH}
                  className="bw-chart__axis-line"
                />
              )}

              {/* Bars */}
              {labels.map((label, catIdx) => {
                const slotW = plotW / catCount;
                const slotX = pad.left + catIdx * slotW;
                const groupPad = Math.min(12, slotW * 0.22);
                const groupW = Math.max(4, slotW - groupPad * 2);
                const barGap = stacked ? 0 : Math.min(4, groupW * 0.08);
                const singleW = stacked
                  ? groupW
                  : Math.max(3, (groupW - barGap * (seriesCount - 1)) / seriesCount);

                let stackCursor = 0;
                const zeroY = pad.top + plotH - ((0 - scale.min) / span) * plotH;

                return (
                  <g
                    key={label + catIdx}
                    onMouseEnter={() => setHoveredIdx(catIdx)}
                  >
                    <rect
                      x={slotX}
                      y={pad.top}
                      width={slotW}
                      height={plotH}
                      fill="transparent"
                    />
                    {series.map((s, sIdx) => {
                      const val = s.data[catIdx] ?? 0;
                      const color = getChartSeriesColor(sIdx, s.color);
                      let y: number;
                      let h: number;
                      let x: number;
                      if (stacked) {
                        const prev = stackCursor;
                        stackCursor += Math.max(0, val);
                        const topY = pad.top + plotH - ((stackCursor - scale.min) / span) * plotH;
                        const botY = pad.top + plotH - ((prev - scale.min) / span) * plotH;
                        y = topY;
                        h = Math.max(0, botY - topY);
                        x = slotX + groupPad;
                      } else {
                        const valY = pad.top + plotH - ((val - scale.min) / span) * plotH;
                        y = Math.min(valY, zeroY);
                        h = Math.max(1.5, Math.abs(zeroY - valY));
                        x = slotX + groupPad + sIdx * (singleW + barGap);
                      }
                      return (
                        <rect
                          key={s.key}
                          className="bw-chart__bar"
                          data-dimmed={hoveredIdx !== null && hoveredIdx !== catIdx ? 'true' : undefined}
                          x={x}
                          y={y}
                          width={singleW}
                          height={h}
                          rx={stacked && sIdx < series.length - 1 ? 0 : 4}
                          fill={color}
                        />
                      );
                    })}

                    {showAxes && (
                      <text
                        x={slotX + slotW / 2}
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
            </>
          ) : (
            <>
              {/* Horizontal bars */}
              {scale.ticks.map((tick) => {
                const x = pad.left + ((tick - scale.min) / span) * plotW;
                return (
                  <g key={tick}>
                    {showGrid && (
                      <line
                        x1={x}
                        y1={pad.top}
                        x2={x}
                        y2={pad.top + plotH}
                        className="bw-chart__grid-line"
                      />
                    )}
                    {showAxes && (
                      <text
                        x={x}
                        y={height - 8}
                        textAnchor="middle"
                        className="bw-chart__axis-label"
                      >
                        {formatValue(tick)}
                      </text>
                    )}
                  </g>
                );
              })}

              {labels.map((label, catIdx) => {
                const slotH = plotH / catCount;
                const slotY = pad.top + catIdx * slotH;
                const groupPad = Math.min(8, slotH * 0.2);
                const groupH = Math.max(4, slotH - groupPad * 2);
                const barH = stacked
                  ? groupH
                  : Math.max(3, (groupH - (seriesCount - 1) * 2) / seriesCount);

                let stackCursor = 0;
                return (
                  <g key={label + catIdx} onMouseEnter={() => setHoveredIdx(catIdx)}>
                    <rect x={pad.left} y={slotY} width={plotW} height={slotH} fill="transparent" />
                    {showAxes && (
                      <text
                        x={pad.left - 8}
                        y={slotY + slotH / 2 + 4}
                        textAnchor="end"
                        className="bw-chart__axis-label"
                      >
                        {label}
                      </text>
                    )}
                    {series.map((s, sIdx) => {
                      const val = Math.max(0, s.data[catIdx] ?? 0);
                      const color = getChartSeriesColor(sIdx, s.color);
                      let x: number;
                      let w: number;
                      let y: number;
                      if (stacked) {
                        x = pad.left + ((stackCursor - scale.min) / span) * plotW;
                        stackCursor += val;
                        const endX = pad.left + ((stackCursor - scale.min) / span) * plotW;
                        w = Math.max(0, endX - x);
                        y = slotY + groupPad;
                      } else {
                        x = pad.left;
                        w = Math.max(1.5, ((val - scale.min) / span) * plotW);
                        y = slotY + groupPad + sIdx * (barH + 2);
                      }
                      return (
                        <rect
                          key={s.key}
                          className="bw-chart__bar"
                          data-dimmed={hoveredIdx !== null && hoveredIdx !== catIdx ? 'true' : undefined}
                          x={x}
                          y={y}
                          width={w}
                          height={barH}
                          rx={stacked && sIdx < series.length - 1 ? 0 : 4}
                          fill={color}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </>
          )}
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
            {series.map((s, sIdx) => (
              <div key={s.key} className="bw-chart__tooltip-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span
                    className="bw-chart__legend-dot"
                    style={{ backgroundColor: getChartSeriesColor(sIdx, s.color) }}
                  />
                  {s.label}
                </span>
                <span className="bw-chart__tooltip-val">
                  {formatValue(s.data[hoveredIdx] ?? 0)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showLegend && series.length > 1 && (
        <div className="bw-chart__legend">
          {series.map((s, sIdx) => (
            <span key={s.key} className="bw-chart__legend-item">
              <span
                className="bw-chart__legend-dot"
                style={{ backgroundColor: getChartSeriesColor(sIdx, s.color) }}
              />
              {s.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
