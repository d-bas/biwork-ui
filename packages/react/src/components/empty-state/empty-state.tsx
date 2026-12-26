import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  getEmptyStateClasses,
  type EmptyStateSize,
  type EmptyStateTone,
  type EmptyStateVariant,
} from '@biwork/core';

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  size?: EmptyStateSize;
  variant?: EmptyStateVariant;
  tone?: EmptyStateTone;
  children?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  actions,
  size = 'md',
  variant = 'plain',
  tone = 'neutral',
  className,
  children,
  ...rest
}: EmptyStateProps) {
  return (
    <div
      {...rest}
      role={rest.role ?? 'status'}
      className={getEmptyStateClasses(className)}
      data-size={size}
      data-variant={variant}
      data-tone={tone}
    >
      {icon != null && icon !== false && (
        <span className="bw-empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      )}

      {(title != null || description != null) && (
        <div className="bw-empty-state__body">
          {title != null && title !== false && (
            <h3 className="bw-empty-state__title">{title}</h3>
          )}
          {description != null && description !== false && (
            <p className="bw-empty-state__description">{description}</p>
          )}
        </div>
      )}

      {children}

      {actions != null && actions !== false && (
        <div className="bw-empty-state__actions">{actions}</div>
      )}
    </div>
  );
}
