import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';
import {
  clampProgressPercent,
  getProgressCircleMetrics,
  getProgressClasses,
  normalizeProgressSegments,
  type BiWorkSize,
  type ProgressColor,
  type ProgressSegment,
  type ProgressType,
} from '@biwork/core';

export interface ProgressProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /** Linear bar (`"line"`) or circular ring (`"circle"`). */
  type?: ProgressType;
  /** Current progress value (`0..max`). Ignored when `segments` are provided. */
  value?: number;
  /** Maximum value (default `100`). */
  max?: number;
  /** Optional segmented progress items for multi-part linear progress (summed into total). */
  segments?: ReadonlyArray<ProgressSegment>;
  /** Shows percentage label (`true` by default). */
  showValue?: boolean;
  /** Custom formatted value text (defaults to `"60%"`). */
  valueLabel?: ReactNode;
  /** Optional label above linear bar or below circle. */
  label?: ReactNode;
  /** Shows legend labels under segmented linear progress (`true` by default). */
  showLegend?: boolean;
  color?: ProgressColor;
  size?: BiWorkSize;
  /** Animated indeterminate state when progress is unknown. */
  indeterminate?: boolean;
  /** Custom stroke width for `type="circle"` (default scales with `size`). */
  strokeWidth?: number;
  /** Custom diameter in px for `type="circle"`. */
  circleSize?: number;
}

const DEFAULT_CIRCLE_DIAMETERS: Record<BiWorkSize, number> = {
  sm: 44,
  md: 68,
  lg: 96,
};

const DEFAULT_STROKE_WIDTHS: Record<BiWorkSize, number> = {
  sm: 4,
  md: 6,
  lg: 8,
};

export function Progress({
  type = 'line',
  value = 0,
  max = 100,
  segments,
  showValue = true,
  valueLabel,
  label,
  showLegend = true,
  color = 'primary',
  size = 'md',
  indeterminate = false,
  strokeWidth,
  circleSize,
  className,
  style,
  ...rest
}: ProgressProps) {
  const hasSegments = Boolean(segments && segments.length > 0);
  const normalized = hasSegments ? normalizeProgressSegments(segments!, max) : null;
  const percent = normalized ? normalized.totalPercent : Math.round(clampProgressPercent(value, max));
  const formattedValue = valueLabel ?? `${percent}%`;

  const diameter = circleSize ?? DEFAULT_CIRCLE_DIAMETERS[size];
  const stroke = strokeWidth ?? DEFAULT_STROKE_WIDTHS[size];
  const circleMetrics = getProgressCircleMetrics(diameter, stroke, indeterminate ? 35 : percent);

  const rootStyle: CSSProperties | undefined =
    type === 'circle' && circleSize !== undefined
      ? {
          ...style,
          ['--bw-progress-circle-size' as string]: `${circleSize}px`,
        }
      : style;

  const ariaProps = {
    role: 'progressbar' as const,
    'aria-valuemin': 0,
    'aria-valuemax': max,
    'aria-valuenow': indeterminate ? undefined : Math.round((percent / 100) * max),
    'aria-label': typeof label === 'string' ? label : rest['aria-label'],
  };

  if (type === 'circle') {
    return (
      <div
        {...rest}
        className={getProgressClasses(className)}
        data-type="circle"
        data-color={color}
        data-size={size}
        data-indeterminate={indeterminate ? 'true' : undefined}
        style={rootStyle}
      >
        <div className="bw-progress__circle" {...ariaProps}>
          <svg
            className="bw-progress__svg"
            viewBox={`0 0 ${diameter} ${diameter}`}
            aria-hidden="true"
          >
            <circle
              className="bw-progress__circle-track"
              cx={diameter / 2}
              cy={diameter / 2}
              r={circleMetrics.radius}
              strokeWidth={stroke}
            />
            <circle
              className="bw-progress__circle-bar"
              cx={diameter / 2}
              cy={diameter / 2}
              r={circleMetrics.radius}
              strokeWidth={stroke}
              strokeDasharray={circleMetrics.circumference}
              strokeDashoffset={circleMetrics.dashOffset}
            />
          </svg>
          {showValue && !indeterminate && (
            <span className="bw-progress__circle-value">{formattedValue}</span>
          )}
        </div>
        {label != null && label !== false && <span className="bw-progress__label">{label}</span>}
      </div>
    );
  }

  return (
    <div
      {...rest}
      className={getProgressClasses(className)}
      data-type="line"
      data-color={color}
      data-size={size}
      data-indeterminate={indeterminate ? 'true' : undefined}
      style={rootStyle}
    >
      {(label != null && label !== false) || (showValue && !indeterminate) ? (
        <div className="bw-progress__header">
          {label != null && label !== false ? (
            <span className="bw-progress__label">{label}</span>
          ) : (
            <span />
          )}
          {showValue && !indeterminate && (
            <span className="bw-progress__value">{formattedValue}</span>
          )}
        </div>
      ) : null}

      <div className="bw-progress__track" {...ariaProps}>
        {indeterminate ? (
          <div className="bw-progress__bar" />
        ) : normalized ? (
          normalized.items.map((seg) => (
            <div
              key={seg.key}
              className="bw-progress__segment"
              data-color={seg.color}
              style={{ width: `${seg.widthPercent}%` }}
              title={seg.label ? `${seg.label}: ${seg.displayPercent}%` : `${seg.displayPercent}%`}
            />
          ))
        ) : (
          <div className="bw-progress__bar" style={{ width: `${percent}%` }} />
        )}
      </div>

      {normalized && showLegend && !indeterminate && (
        <div className="bw-progress__legend">
          {normalized.items.map((seg) => (
            <span key={seg.key} className="bw-progress__legend-item">
              <span className="bw-progress__legend-dot" data-color={seg.color} aria-hidden="true" />
              {seg.label && <span>{seg.label}</span>}
              <span className="bw-progress__legend-value">{seg.displayPercent}%</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
