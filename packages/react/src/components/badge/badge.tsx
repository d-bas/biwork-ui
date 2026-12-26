import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import {
  formatBadgeCount,
  getBadgeAnchorClasses,
  getBadgeClasses,
  type BadgeAnchorPosition,
  type BadgeColor,
  type BadgeShape,
  type BadgeVariant,
  type BiWorkSize,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface BadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BiWorkSize;
  shape?: BadgeShape;
  /** Leading colored status dot. */
  dot?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /** Shows a dismiss (`×`) button when provided. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  removeLabel?: string;
}

export function Badge({
  variant = 'soft',
  color = 'primary',
  size = 'md',
  shape = 'rounded',
  dot = false,
  startIcon,
  endIcon,
  onRemove,
  removeLabel = 'Remove',
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={getBadgeClasses(className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-shape={shape}
    >
      {dot && <span className="bw-badge__dot" aria-hidden="true" />}
      {startIcon}
      {children != null && children !== false && (
        <span className="bw-badge__label">{children}</span>
      )}
      {endIcon}
      {onRemove && (
        <CloseButton
          className="bw-badge__remove"
          size="xs"
          shape="circle"
          tone="inherit"
          label={removeLabel}
          onClick={(e) => {
            e.stopPropagation();
            onRemove(e);
          }}
        />
      )}
    </span>
  );
}

export interface BadgeAnchorProps extends Omit<ComponentPropsWithRef<'span'>, 'content'> {
  /** Number or short text shown in the corner badge. */
  content?: number | string;
  /** Caps numeric `content` (e.g. `99` -> `"99+"`). */
  max?: number;
  /** Renders a minimal dot indicator instead of text. */
  dot?: boolean;
  /** Hides the corner badge when `content` is `0` (default `true`). */
  hideZero?: boolean;
  /** Explicitly controls visibility (overrides `hideZero`). */
  hidden?: boolean;
  color?: BadgeColor;
  position?: BadgeAnchorPosition;
  children: ReactNode;
}

export function BadgeAnchor({
  content,
  max = 99,
  dot = false,
  hideZero = true,
  hidden,
  color = 'error',
  position = 'top-right',
  className,
  children,
  ...rest
}: BadgeAnchorProps) {
  const isZeroHidden = hideZero && content === 0 && !dot;
  const shouldShow = !hidden && !isZeroHidden && (dot || (content !== undefined && content !== ''));

  return (
    <span {...rest} className={getBadgeAnchorClasses(className)}>
      {children}
      {shouldShow && (
        <span
          className="bw-badge-anchor__badge"
          data-color={color}
          data-position={position}
          data-dot={dot ? 'true' : undefined}
        >
          {dot ? null : formatBadgeCount(content, max)}
        </span>
      )}
    </span>
  );
}
