import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import {
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  type InputFieldBaseProps,
} from '@biwork/core';

export interface InputFieldProps
  extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'prefix'>,
    InputFieldBaseProps {
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  controlClassName?: string;
}

export function InputField({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  size = 'md',
  invalid,
  disabled = false,
  readOnly = false,
  fullWidth = true,
  prefix,
  suffix,
  className,
  controlClassName,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: InputFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);

  const ids = getInputFieldDescribedBy(inputId, {
    hasHelper: Boolean(helperText),
    hasError,
  });

  const describedBy = [ariaDescribedBy, ids.describedBy].filter(Boolean).join(' ') || undefined;

  return (
    <div
      className={getInputFieldClasses(className)}
      data-size={size}
      data-full-width={fullWidth ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label className="bw-input-field__label" htmlFor={ids.inputId}>
            {label}
          </label>
          {required && (
            <span className="bw-input-field__required" aria-hidden="true">
              *
            </span>
          )}
          {optional && !required && (
            <span className="bw-input-field__optional">{optionalText}</span>
          )}
        </div>
      )}

      <div
        className={getInputControlClasses(controlClassName)}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
      >
        {prefix != null && prefix !== false && (
          <span className="bw-input-field__prefix">{prefix}</span>
        )}
        <input
          {...rest}
          id={ids.inputId}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className="bw-input-field__input"
        />
        {suffix != null && suffix !== false && (
          <span className="bw-input-field__suffix">{suffix}</span>
        )}
      </div>

      {hasError ? (
        <p id={ids.errorId} className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && (
          <p id={ids.helperId} className="bw-input-field__helper">
            {helperText}
          </p>
        )
      )}
    </div>
  );
}
