import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  getStatusClasses,
  type StatusSize,
  type StatusTone,
  type StatusVariant,
} from '@biwork/core';

export interface StatusProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  tone?: StatusTone;
  variant?: StatusVariant;
  size?: StatusSize;
  /** Animates a subtle live pulse around the dot (e.g. for "Running", "Syncing"). */
  pulse?: boolean;
  /** Optional custom icon rendered instead of the status dot. */
  icon?: ReactNode;
  children?: ReactNode;
}

export function Status({
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  pulse = false,
  icon,
  className,
  children,
  ...rest
}: StatusProps) {
  return (
    <span
      {...rest}
      className={getStatusClasses(className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
    >
      {icon != null && icon !== false ? (
        <span className="bw-status__icon" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span
          className="bw-status__dot"
          data-pulse={pulse ? 'true' : undefined}
          aria-hidden="true"
        />
      )}
      {children != null && children !== false && (
        <span className="bw-status__label">{children}</span>
      )}
    </span>
  );
}
