import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import {
  getRadioGroupClasses,
  type BiWorkSize,
  type RadioGroupOrientation,
  type RadioGroupVariant,
  type RadioOption,
} from '@biwork/core';

export interface RadioGroupProps<T = string> {
  name?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  options: ReadonlyArray<RadioOption<T>>;
  /** Controlled selected value. */
  value?: T | null;
  /** Uncontrolled initial selected value. */
  defaultValue?: T | null;
  /** Called when the selected option changes. */
  onChange?: (value: T, option: RadioOption<T>) => void;
  /** Layout mode: `"vertical"` (default), `"horizontal"`, or `"grid"`. */
  orientation?: RadioGroupOrientation;
  /** Number of columns when `orientation="grid"` (default `2`). */
  columns?: number;
  /** Visual style: `"default"` circular radio or `"card"` selectable option box. */
  variant?: RadioGroupVariant;
  size?: BiWorkSize;
  className?: string;
}

export function RadioGroup<T = string>({
  name,
  label,
  helperText,
  error,
  required = false,
  disabled = false,
  options,
  value,
  defaultValue = null,
  onChange,
  orientation = 'vertical',
  columns = 2,
  variant = 'default',
  size = 'md',
  className,
}: RadioGroupProps<T>) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const [internalValue, setInternalValue] = useState<T | null>(defaultValue);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const isInvalid = Boolean(error);

  const gridStyle: CSSProperties | undefined =
    orientation === 'grid'
      ? ({ '--bw-radio-columns': String(Math.max(1, columns)) } as CSSProperties)
      : undefined;

  const handleSelect = (option: RadioOption<T>) => {
    if (disabled || option.disabled) return;
    if (!isControlled) {
      setInternalValue(option.value);
    }
    onChange?.(option.value, option);
  };

  return (
    <fieldset
      className={getRadioGroupClasses(className)}
      data-orientation={orientation}
      data-variant={variant}
      data-size={size}
      disabled={disabled}
    >
      {label != null && (
        <legend className="bw-radio-group__legend">
          {label}
          {required && (
            <span className="bw-radio-group__required" aria-hidden="true">
              *
            </span>
          )}
        </legend>
      )}

      <div className="bw-radio-group__items" style={gridStyle}>
        {options.map((opt) => {
          const isChecked = currentValue === opt.value;
          const isOptionDisabled = disabled || Boolean(opt.disabled);
          const inputId = `${groupName}-${String(opt.value)}`;

          return (
            <label
              key={String(opt.value)}
              htmlFor={inputId}
              className="bw-radio"
              data-checked={isChecked ? 'true' : undefined}
              data-disabled={isOptionDisabled ? 'true' : undefined}
              data-invalid={isInvalid ? 'true' : undefined}
            >
              <input
                id={inputId}
                type="radio"
                name={groupName}
                value={String(opt.value)}
                checked={isChecked}
                disabled={isOptionDisabled}
                required={required}
                className="bw-radio__input"
                onChange={() => handleSelect(opt)}
              />
              <span className="bw-radio__circle" aria-hidden="true" />
              <span className="bw-radio__content">
                <span className="bw-radio__label">{opt.label}</span>
                {opt.description != null && (
                  <span className="bw-radio__description">{opt.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {error != null && error !== false ? (
        <p className="bw-radio-group__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null && <p className="bw-radio-group__helper">{helperText}</p>
      )}
    </fieldset>
  );
}
