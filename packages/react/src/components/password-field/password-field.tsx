import { useState, type ReactNode } from 'react';
import {
  DEFAULT_HIDE_PASSWORD_LABEL,
  DEFAULT_SHOW_PASSWORD_LABEL,
  getPasswordFieldClasses,
  getPasswordInputType,
  getPasswordToggleClasses,
  getPasswordToggleLabel,
  type PasswordFieldBaseProps,
} from '@biwork/core';
import { InputField, type InputFieldProps } from '../input-field/index.js';

export interface PasswordFieldProps
  extends Omit<InputFieldProps, 'type'>,
    PasswordFieldBaseProps {
  /** Callback fired when password visibility changes. */
  onVisibleChange?: (visible: boolean) => void;
  /** Custom class for the visibility toggle button. */
  toggleClassName?: string;
  /** Custom icon rendered when password is hidden (defaults to eye icon). */
  showIcon?: ReactNode;
  /** Custom icon rendered when password is visible (defaults to eye-off icon). */
  hideIcon?: ReactNode;
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="bw-password-field__icon"
      aria-hidden="true"
    >
      <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
      <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="bw-password-field__icon"
      aria-hidden="true"
    >
      <path d="M10.585 10.587a2 2 0 0 0 2.829 2.828" />
      <path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

export function PasswordField({
  visible: controlledVisible,
  defaultVisible = false,
  onVisibleChange,
  showPasswordLabel = DEFAULT_SHOW_PASSWORD_LABEL,
  hidePasswordLabel = DEFAULT_HIDE_PASSWORD_LABEL,
  toggleClassName,
  showIcon,
  hideIcon,
  suffix,
  disabled = false,
  className,
  ...rest
}: PasswordFieldProps) {
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible);
  const isControlled = controlledVisible !== undefined;
  const isVisible = isControlled ? controlledVisible : uncontrolledVisible;

  const toggleLabel = getPasswordToggleLabel(isVisible, {
    show: showPasswordLabel,
    hide: hidePasswordLabel,
  });

  const handleToggle = () => {
    if (disabled) return;
    const next = !isVisible;
    if (!isControlled) {
      setUncontrolledVisible(next);
    }
    onVisibleChange?.(next);
  };

  const toggleButton = (
    <button
      type="button"
      className={getPasswordToggleClasses(toggleClassName)}
      aria-label={toggleLabel}
      aria-pressed={isVisible}
      title={toggleLabel}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleToggle}
    >
      {isVisible ? (hideIcon ?? <EyeOffIcon />) : (showIcon ?? <EyeIcon />)}
    </button>
  );

  const combinedSuffix =
    suffix != null && suffix !== false ? (
      <span className="bw-password-field__suffix-group">
        {suffix}
        {toggleButton}
      </span>
    ) : (
      toggleButton
    );

  return (
    <InputField
      {...rest}
      type={getPasswordInputType(isVisible)}
      disabled={disabled}
      suffix={combinedSuffix}
      className={getPasswordFieldClasses(className)}
    />
  );
}
