import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { cn, type SkeletonVariant } from '@biwork/core';

export interface SkeletonProps extends ComponentPropsWithRef<'div'> {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  /** Number of stacked text lines when `variant="text"` (default `1`). */
  lines?: number;
  /** Enables shimmer sweep animation (default `true`). */
  animated?: boolean;
}

function toCssUnit(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  radius,
  lines = 1,
  animated = true,
  className,
  style,
  ...rest
}: SkeletonProps) {
  const itemStyle: CSSProperties = {
    ...(width !== undefined ? { width: toCssUnit(width) } : undefined),
    ...(height !== undefined ? { height: toCssUnit(height) } : undefined),
    ...(radius !== undefined ? { borderRadius: toCssUnit(radius) } : undefined),
    ...style,
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div
        {...rest}
        className={cn('bw-skeleton-lines', className)}
        style={width !== undefined ? { width: toCssUnit(width) } : undefined}
        aria-hidden="true"
      >
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className="bw-skeleton"
            data-variant="text"
            data-animated={animated ? 'true' : undefined}
            style={height !== undefined ? { height: toCssUnit(height) } : undefined}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      {...rest}
      className={cn('bw-skeleton', className)}
      data-variant={variant}
      data-animated={animated ? 'true' : undefined}
      style={itemStyle}
      aria-hidden="true"
    />
  );
}
