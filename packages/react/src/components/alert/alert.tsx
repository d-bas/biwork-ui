import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import {
  getAlertClasses,
  getAlertRole,
  type AlertSize,
  type AlertTone,
  type AlertVariant,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  tone?: AlertTone;
  variant?: AlertVariant;
  size?: AlertSize;
  title?: ReactNode;
  /** Custom leading icon (overrides default tone icon). */
  icon?: ReactNode;
  /** Hides the leading icon completely. */
  hideIcon?: boolean;
  /** Optional actions rendered at the end of the banner (e.g. buttons or links). */
  actions?: ReactNode;
  /** Shows a dismiss (`×`) button and invokes this callback on click. */
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  closeLabel?: string;
}

function DefaultAlertIcon({ tone }: { tone: AlertTone }) {
  if (tone === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.2 2.4 2.4 4.8-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tone === 'warning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path
          d="M12 3.8 21 19.2a1 1 0 0 1-.86 1.5H3.86a1 1 0 0 1-.86-1.5L12 3.8Z"
          strokeLinejoin="round"
        />
        <path d="M12 9.5v4.5M12 17.2h.01" strokeLinecap="round" />
      </svg>
    );
  }
  if (tone === 'error') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5M12 16h.01" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
    </svg>
  );
}

export function Alert({
  tone = 'info',
  variant = 'soft',
  size = 'md',
  title,
  icon,
  hideIcon = false,
  actions,
  onClose,
  closeLabel = 'Dismiss alert',
  role,
  className,
  children,
  ...rest
}: AlertProps) {
  return (
    <div
      {...rest}
      role={role ?? getAlertRole(tone)}
      className={getAlertClasses(className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
    >
      {!hideIcon && (
        <span className="bw-alert__icon" aria-hidden="true">
          {icon ?? <DefaultAlertIcon tone={tone} />}
        </span>
      )}

      <div className="bw-alert__body">
        {title != null && title !== false && <div className="bw-alert__title">{title}</div>}
        {children != null && children !== false && (
          <div className="bw-alert__description">{children}</div>
        )}
      </div>

      {actions != null && actions !== false && <div className="bw-alert__actions">{actions}</div>}

      {onClose && (
        <CloseButton
          className="bw-alert__close"
          size="md"
          tone={variant === 'solid' ? 'inherit' : 'neutral'}
          label={closeLabel}
          onClick={onClose}
        />
      )}
    </div>
  );
}
