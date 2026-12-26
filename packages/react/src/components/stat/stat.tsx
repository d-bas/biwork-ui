import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react';
import {
  buildSparklinePaths,
  getStatClasses,
  getStatGroupClasses,
  getStatSentiment,
  type BiWorkSize,
  type ProgressColor,
  type StatTone,
  type StatTrend,
  type StatVariant,
} from '@biwork/core';
import { Progress } from '../progress/index.js';
import { Skeleton } from '../skeleton/index.js';

function TrendArrow({ trend }: { trend: StatTrend }) {
  if (trend === 'up') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (trend === 'down') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M7 7 17 17M17 9v8H9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M5 12h14m-4-4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TONE_TO_PROGRESS: Record<StatTone, ProgressColor> = {
  neutral: 'neutral',
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

export interface StatProps extends Omit<ComponentPropsWithRef<'div'>, 'prefix'> {
  label: ReactNode;
  value: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Delta text shown in the trend badge (e.g. `"+12.4%"`). */
  delta?: ReactNode;
  trend?: StatTrend;
  /** Treats downward trend as positive (useful for error rate, churn, latency). */
  invertTrend?: boolean;
  /** Comparison caption next to delta (e.g. `"vs. last month"`). */
  helperText?: ReactNode;
  icon?: ReactNode;
  /** Optional numeric series rendered as a crisp inline SVG sparkline. */
  sparkline?: ReadonlyArray<number>;
  /** Optional goal progress value (`0..100`). */
  progress?: number;
  progressLabel?: ReactNode;
  variant?: StatVariant;
  tone?: StatTone;
  size?: BiWorkSize;
  loading?: boolean;
  clickable?: boolean;
  children?: ReactNode;
}

export function Stat({
  label,
  value,
  prefix,
  suffix,
  delta,
  trend = 'flat',
  invertTrend = false,
  helperText,
  icon,
  sparkline,
  progress,
  progressLabel,
  variant = 'card',
  tone = 'neutral',
  size = 'md',
  loading = false,
  clickable = false,
  onClick,
  onKeyDown,
  className,
  children,
  ...rest
}: StatProps) {
  const isInteractive = clickable || Boolean(onClick);
  const spark = sparkline ? buildSparklinePaths(sparkline, 88, 32) : null;
  const sentiment = getStatSentiment(trend, invertTrend);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!isInteractive || event.defaultPrevented || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <div
      {...rest}
      role={isInteractive ? (rest.role ?? 'button') : rest.role}
      tabIndex={isInteractive && rest.tabIndex === undefined ? 0 : rest.tabIndex}
      className={getStatClasses(className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-clickable={isInteractive ? 'true' : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      <div className="bw-stat__header">
        <span className="bw-stat__label">{label}</span>
        {icon != null && icon !== false && <span className="bw-stat__icon">{icon}</span>}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Skeleton variant="rect" width="60%" height={size === 'sm' ? 22 : size === 'lg' ? 34 : 28} radius="var(--bw-radius-sm)" />
          <Skeleton variant="text" width="45%" height={12} />
        </div>
      ) : (
        <>
          <div className="bw-stat__main">
            <div className="bw-stat__value-row">
              {prefix != null && prefix !== false && <span className="bw-stat__affix">{prefix}</span>}
              <span className="bw-stat__value">{value}</span>
              {suffix != null && suffix !== false && <span className="bw-stat__affix">{suffix}</span>}
            </div>

            {spark && (
              <svg
                viewBox="0 0 88 32"
                preserveAspectRatio="none"
                className="bw-stat__sparkline"
                aria-hidden="true"
              >
                <path d={spark.area} className="bw-stat__sparkline-area" />
                <path d={spark.line} className="bw-stat__sparkline-line" />
              </svg>
            )}
          </div>

          {progress !== undefined && (
            <div className="bw-stat__progress">
              <Progress
                type="line"
                value={progress}
                size="sm"
                color={TONE_TO_PROGRESS[tone]}
                label={progressLabel}
                showValue
              />
            </div>
          )}

          {(delta != null && delta !== false) || (helperText != null && helperText !== false) ? (
            <div className="bw-stat__footer">
              {delta != null && delta !== false && (
                <span className="bw-stat__delta" data-sentiment={sentiment}>
                  <TrendArrow trend={trend} />
                  <span>{delta}</span>
                </span>
              )}
              {helperText != null && helperText !== false && <span>{helperText}</span>}
            </div>
          ) : null}

          {children}
        </>
      )}
    </div>
  );
}

export interface StatGroupProps extends ComponentPropsWithRef<'div'> {
  /** Optional fixed column count (`2 | 3 | 4`, responsive on narrow viewports). */
  columns?: 2 | 3 | 4;
  children?: ReactNode;
}

export function StatGroup({ columns, className, children, ...rest }: StatGroupProps) {
  return (
    <div
      {...rest}
      className={getStatGroupClasses(className)}
      data-columns={columns !== undefined ? String(columns) : undefined}
    >
      {children}
    </div>
  );
}
