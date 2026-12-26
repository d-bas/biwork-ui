import {
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import {
  getSwitchClasses,
  type BiWorkSize,
  type SwitchColor,
  type SwitchLabelPosition,
} from '@biwork/core';

export interface SwitchProps
  extends Omit<
    ComponentPropsWithRef<'input'>,
    'type' | 'size' | 'color' | 'onChange' | 'checked' | 'defaultChecked'
  > {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  labelPosition?: SwitchLabelPosition;
  /** Controlled checked state. */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Text rendered inside track when ON (e.g. `"On"`). */
  onText?: string;
  /** Text rendered inside track when OFF (e.g. `"Off"`). */
  offText?: string;
  /** Icon rendered inside the thumb for both states (overridden by `checkedIcon`/`uncheckedIcon`). */
  thumbIcon?: ReactNode;
  /** Icon rendered inside the thumb when ON. */
  checkedIcon?: ReactNode;
  /** Icon rendered inside the thumb when OFF. */
  uncheckedIcon?: ReactNode;
  size?: BiWorkSize;
  color?: SwitchColor;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
}

export function Switch({
  id,
  label,
  description,
  error,
  invalid,
  labelPosition = 'right',
  checked,
  defaultChecked = false,
  onText,
  offText,
  thumbIcon,
  checkedIcon,
  uncheckedIcon,
  size = 'md',
  color = 'primary',
  disabled = false,
  className,
  onChange,
  ...rest
}: SwitchProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [internalChecked, setInternalChecked] = useState(defaultChecked);

  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;
  const isInvalid = Boolean(invalid || error);
  const trackText = isChecked ? onText : offText;
  const activeThumbIcon = isChecked ? (checkedIcon ?? thumbIcon) : (uncheckedIcon ?? thumbIcon);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const next = event.target.checked;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onChange?.(next, event);
  };

  return (
    <div className="bw-switch-field">
      <label
        htmlFor={inputId}
        className={getSwitchClasses(className)}
        data-checked={isChecked ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-label-position={labelPosition}
        data-size={size}
        data-color={color}
      >
        <input
          {...rest}
          id={inputId}
          type="checkbox"
          role="switch"
          checked={isChecked}
          disabled={disabled}
          aria-checked={isChecked}
          aria-invalid={isInvalid || undefined}
          className="bw-switch__input"
          onChange={handleChange}
        />

        <span className="bw-switch__track" aria-hidden="true">
          {trackText != null && <span className="bw-switch__text">{trackText}</span>}
          <span className="bw-switch__thumb">{activeThumbIcon}</span>
        </span>

        {(label != null || description != null) && (
          <span className="bw-switch__content">
            {label != null && <span className="bw-switch__label">{label}</span>}
            {description != null && <span className="bw-switch__description">{description}</span>}
          </span>
        )}
      </label>

      {error != null && error !== false && (
        <p className="bw-switch-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
