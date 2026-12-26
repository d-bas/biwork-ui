import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { cn, type LoadingSize, type LoadingVariant } from '@biwork/core';

export interface LoadingProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /** Animation style (default `"banter"` — dynamic 3x3 grid box animation). */
  variant?: LoadingVariant;
  /** Size preset or explicit pixel dimension (default `"md"`). */
  size?: LoadingSize;
  /** Optional visible label text. */
  label?: string;
  /** Displays label alongside loader instead of below. */
  inline?: boolean;
  /** Custom loader color (defaults to `--bw-color-primary`). */
  color?: string;
  /** Renders as an absolute overlay centered inside its positioned parent. */
  overlay?: boolean;
  /** Renders as a fixed fullscreen glass overlay. */
  fullscreen?: boolean;
  /** Accessible status text when no visible `label` is provided (default `"Loading..."`). */
  ariaLabel?: string;
}

const BANTER_BOXES = Array.from({ length: 9 }, (_, i) => i);

export function Loading({
  variant = 'banter',
  size = 'md',
  label,
  inline = false,
  color,
  overlay = false,
  fullscreen = false,
  ariaLabel = 'Loading...',
  className,
  style,
  ...rest
}: LoadingProps) {
  const isSizeToken = typeof size === 'string';
  const mergedStyle: CSSProperties = {
    ...(typeof size === 'number'
      ? ({ '--bw-loader-size': `${size}px` } as CSSProperties)
      : undefined),
    ...(color ? { color } : undefined),
    ...style,
  };

  return (
    <div
      {...rest}
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn('bw-loading', className)}
      data-variant={variant}
      data-size={isSizeToken ? size : undefined}
      data-inline={inline ? 'true' : undefined}
      data-overlay={overlay ? 'true' : undefined}
      data-fullscreen={fullscreen ? 'true' : undefined}
      style={mergedStyle}
    >
      {variant === 'banter' ? (
        <div className="bw-banter-loader" aria-hidden="true">
          {BANTER_BOXES.map((idx) => (
            <div key={idx} className="bw-banter-loader__box" />
          ))}
        </div>
      ) : (
        <div className="bw-loading__spinner" aria-hidden="true" />
      )}

      {label ? (
        <span className="bw-loading__label">{label}</span>
      ) : (
        <span className="bw-sr-only">{ariaLabel}</span>
      )}
    </div>
  );
}
