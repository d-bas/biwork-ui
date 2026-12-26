import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  getButtonClasses,
  getButtonDataAttributes,
  type ButtonBaseProps,
} from '@biwork/core';

export interface ButtonProps
  extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'color'>,
    ButtonBaseProps {
  children?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export function Button({
  variant = 'secondary',
  color,
  size = 'md',
  iconOnly = false,
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className,
  startIcon,
  endIcon,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      {...rest}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={getButtonClasses(className)}
      {...getButtonDataAttributes({
        variant,
        color,
        size,
        iconOnly,
        loading,
        disabled: isDisabled,
        fullWidth,
      })}
    >
      {loading ? <span className="bw-button__spinner" aria-hidden="true" /> : startIcon}
      {children != null && children !== false && (
        <span className="bw-button__content">{children}</span>
      )}
      {!loading && endIcon}
    </button>
  );
}
