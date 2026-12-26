import type { ComponentPropsWithRef, CSSProperties } from 'react';
import {
  getCloseButtonClasses,
  getCountdownDashOffset,
  type CloseButtonShape,
  type CloseButtonSize,
  type CloseButtonTone,
  type CloseButtonVariant,
} from '@biwork/core';

export interface CloseButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  size?: CloseButtonSize;
  variant?: CloseButtonVariant;
  shape?: CloseButtonShape;
  tone?: CloseButtonTone;
  /** Accessible label used when `aria-label` is not explicitly provided. */
  label?: string;
  /** Countdown duration in milliseconds (renders animated circular timer ring when > 0). */
  duration?: number;
  /** Controlled remaining percentage (`0..100`) for a static/manual timer ring. */
  progress?: number;
  /** Pauses the CSS countdown animation (e.g. on hover/focus of a parent Toast). */
  paused?: boolean;
  /** Called when the CSS countdown animation completes. */
  onCountdownComplete?: () => void;
  /** Key/token to restart the countdown animation when changed. */
  countdownKey?: string | number;
}

export function CloseButton({
  size = 'md',
  variant = 'ghost',
  shape = 'rounded',
  tone = 'neutral',
  label = 'Close',
  duration,
  progress,
  paused = false,
  onCountdownComplete,
  countdownKey,
  type = 'button',
  'aria-label': ariaLabel,
  className,
  style,
  ...rest
}: CloseButtonProps) {
  const strokeWidth = size === 'xs' ? 2.2 : 1.9;
  const hasAnimatedRing = duration !== undefined && duration > 0 && progress === undefined;
  const hasStaticRing = progress !== undefined;
  const hasRing = hasAnimatedRing || hasStaticRing;

  const mergedStyle: CSSProperties | undefined = hasAnimatedRing
    ? ({ ...style, '--bw-close-duration': `${duration}ms` } as CSSProperties)
    : style;

  return (
    <button
      {...rest}
      type={type}
      aria-label={ariaLabel ?? label}
      className={getCloseButtonClasses(className)}
      style={mergedStyle}
      data-size={size}
      data-variant={variant}
      data-shape={shape}
      data-tone={tone}
      data-countdown={hasRing ? 'true' : undefined}
      data-animated-ring={hasAnimatedRing ? 'true' : undefined}
      data-paused={paused ? 'true' : undefined}
    >
      {hasRing && (
        <svg
          key={countdownKey ?? duration}
          viewBox="0 0 24 24"
          fill="none"
          className="bw-close-button__ring"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10.5"
            strokeWidth="2"
            className="bw-close-button__ring-track"
          />
          <circle
            cx="12"
            cy="12"
            r="10.5"
            strokeWidth="2"
            pathLength="100"
            className="bw-close-button__ring-value"
            style={
              hasStaticRing
                ? { strokeDashoffset: getCountdownDashOffset(progress) }
                : undefined
            }
            onAnimationEnd={hasAnimatedRing ? onCountdownComplete : undefined}
          />
        </svg>
      )}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="bw-close-button__icon"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  );
}
