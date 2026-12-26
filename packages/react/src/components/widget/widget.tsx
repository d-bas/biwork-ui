import type { CSSProperties, ReactNode } from 'react';
import {
  getWidgetClasses,
  getWidgetDeltaClasses,
  type WidgetDeltaDirection,
  type WidgetDeltaVariant,
  type WidgetMetricSize,
  type WidgetPadding,
  type WidgetVariant,
} from '@biwork/core';
import { EmptyState } from '../empty-state/index.js';
import { Skeleton } from '../skeleton/index.js';

export interface WidgetProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  /** Right-side header slot (legend, period label, delta badge, buttons). */
  headerEnd?: ReactNode;
  footer?: ReactNode;
  variant?: WidgetVariant;
  padding?: WidgetPadding;
  /** Column span when rendered inside `WidgetGrid` (1..12). */
  colSpan?: number;
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function Widget({
  title,
  subtitle,
  icon,
  headerEnd,
  footer,
  variant = 'framed',
  padding = 'md',
  colSpan,
  loading = false,
  empty = false,
  emptyTitle = 'No data yet',
  emptyDescription = 'Connect a data source or adjust the date range.',
  className,
  style,
  children,
}: WidgetProps) {
  const hasHeader = title != null || subtitle != null || icon != null || headerEnd != null;
  const rootStyle: CSSProperties = {
    ...style,
    ...(colSpan !== undefined ? { gridColumn: `span ${colSpan} / span ${colSpan}` } : {}),
  };

  return (
    <section
      className={getWidgetClasses(className)}
      data-variant={variant}
      data-padding={padding}
      style={rootStyle}
    >
      {hasHeader && (
        <header className="bw-widget__header">
          <div className="bw-widget__header-start">
            {icon != null && icon !== false && (
              <span className="bw-widget__icon" aria-hidden="true">
                {icon}
              </span>
            )}
            {(title != null || subtitle != null) && (
              <div className="bw-widget__titles">
                {title != null && title !== false && (
                  <h3 className="bw-widget__title">{title}</h3>
                )}
                {subtitle != null && subtitle !== false && (
                  <p className="bw-widget__subtitle">{subtitle}</p>
                )}
              </div>
            )}
          </div>
          {headerEnd != null && headerEnd !== false && (
            <div className="bw-widget__header-end">{headerEnd}</div>
          )}
        </header>
      )}

      <div className="bw-widget__body">
        {loading ? (
          <div className="bw-widget__loading" aria-busy="true">
            <Skeleton variant="text" width="38%" />
            <Skeleton variant="rect" height="96px" radius="var(--bw-radius-md)" />
          </div>
        ) : empty ? (
          <EmptyState size="sm" title={emptyTitle} description={emptyDescription} />
        ) : (
          children
        )}
      </div>

      {footer != null && footer !== false && (
        <footer className="bw-widget__footer">{footer}</footer>
      )}
    </section>
  );
}

export interface WidgetDeltaProps {
  direction?: WidgetDeltaDirection;
  variant?: WidgetDeltaVariant;
  className?: string;
  children: ReactNode;
}

export function WidgetDelta({
  direction = 'up',
  variant = 'plain',
  className,
  children,
}: WidgetDeltaProps) {
  return (
    <span
      className={getWidgetDeltaClasses(className)}
      data-direction={direction}
      data-variant={variant}
    >
      {direction === 'up' && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
          <path d="M12 19V5m0 0-6 6m6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {direction === 'down' && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
          <path d="M12 5v14m0 0 6-6m-6 6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span>{children}</span>
    </span>
  );
}

export interface WidgetMetricsProps {
  dividers?: boolean;
  className?: string;
  children?: ReactNode;
}

export function WidgetMetrics({ dividers = true, className, children }: WidgetMetricsProps) {
  return (
    <div
      className={className ? `bw-widget-metrics ${className}` : 'bw-widget-metrics'}
      data-dividers={dividers ? 'true' : undefined}
    >
      {children}
    </div>
  );
}

export interface WidgetMetricProps {
  label: ReactNode;
  value: ReactNode;
  /** Optional inline delta badge next to the value (Overview style). */
  inlineDelta?: ReactNode;
  /** Optional secondary row beneath value (delta + period text). */
  meta?: ReactNode;
  /** Right-aligned visual slot (e.g. `Sparkline` or mini `GaugeChart`). */
  visual?: ReactNode;
  size?: WidgetMetricSize;
  className?: string;
}

export function WidgetMetric({
  label,
  value,
  inlineDelta,
  meta,
  visual,
  size = 'md',
  className,
}: WidgetMetricProps) {
  return (
    <div
      className={className ? `bw-widget-metric ${className}` : 'bw-widget-metric'}
      data-size={size}
    >
      <div className="bw-widget-metric__main">
        <span className="bw-widget-metric__label">{label}</span>
        <div className="bw-widget-metric__value-row">
          <span className="bw-widget-metric__value">{value}</span>
          {inlineDelta}
        </div>
        {meta != null && meta !== false && (
          <div className="bw-widget-metric__meta">{meta}</div>
        )}
      </div>

      {visual != null && visual !== false && (
        <div className="bw-widget-metric__visual">{visual}</div>
      )}
    </div>
  );
}

export interface WidgetGridProps {
  columns?: number;
  gap?: number | string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function WidgetGrid({
  columns = 12,
  gap = '1rem',
  className,
  style,
  children,
}: WidgetGridProps) {
  const gridStyle = {
    ...style,
    '--bw-wg-cols': columns,
    '--bw-wg-gap': typeof gap === 'number' ? `${gap}px` : gap,
  } as CSSProperties;

  return (
    <div
      className={className ? `bw-widget-grid ${className}` : 'bw-widget-grid'}
      style={gridStyle}
    >
      {children}
    </div>
  );
}
