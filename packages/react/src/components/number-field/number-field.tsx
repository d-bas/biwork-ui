import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  clampNumber,
  formatNumberValue,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  parseNumberInput,
  sanitizeNumberDraft,
  stepNumberValue,
  type BiWorkSize,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface NumberFieldProps {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Controlled numeric value. */
  value?: number | null;
  /** Uncontrolled initial numeric value. */
  defaultValue?: number | null;
  /** Called whenever the numeric value changes. */
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Optional fixed decimal places for display/stepping. */
  precision?: number;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  /** Shows `−` / `+` stepper buttons on the right (default `true`). */
  showStepper?: boolean;
  /** Shows clear (`×`) button when a value is entered (default `false`). */
  clearable?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function NumberField({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  step = 1,
  precision,
  allowNegative = true,
  allowDecimal = true,
  showStepper = true,
  clearable = false,
  prefix,
  suffix,
  size = 'md',
  invalid,
  disabled = false,
  readOnly = false,
  fullWidth = true,
  className,
}: NumberFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<number | null>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [draft, setDraft] = useState(() => formatNumberValue(currentValue, precision));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatNumberValue(currentValue, precision));
    }
  }, [currentValue, precision, focused]);

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, {
    hasHelper: Boolean(helperText),
    hasError,
  });

  const canDecrement =
    !disabled && !readOnly && (min === undefined || currentValue === null || currentValue > min);
  const canIncrement =
    !disabled && !readOnly && (max === undefined || currentValue === null || currentValue < max);

  const commit = (next: number | null, syncDraft = true) => {
    const finalValue = next === null ? null : clampNumber(next, min, max);
    if (!isControlled) {
      setInternalValue(finalValue);
    }
    if (syncDraft) {
      setDraft(formatNumberValue(finalValue, precision));
    }
    onChange?.(finalValue);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizeNumberDraft(event.target.value, { allowNegative, allowDecimal });
    setDraft(sanitized);
    const parsed = parseNumberInput(sanitized);
    if (parsed !== null || sanitized === '') {
      const next = sanitized === '' ? null : parsed;
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseNumberInput(draft);
    if (parsed === null) {
      commit(null, true);
      return;
    }
    const clamped = clampNumber(parsed, min, max);
    const formatted =
      precision !== undefined ? Number(clamped.toFixed(precision)) : clamped;
    commit(formatted, true);
  };

  const handleStep = (direction: 1 | -1, multiplier = 1) => {
    if (disabled || readOnly) return;
    const next = stepNumberValue(currentValue, direction, {
      step,
      min,
      max,
      precision,
      multiplier,
    });
    commit(next, true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      handleStep(1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      handleStep(-1, event.shiftKey ? 10 : 1);
    }
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (disabled || readOnly) return;
    commit(null, true);
    inputRef.current?.focus();
  };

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
        className={getInputControlClasses('bw-number-field__control')}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        data-no-stepper={!showStepper ? 'true' : undefined}
      >
        {prefix != null && prefix !== false && (
          <span className="bw-input-field__prefix">{prefix}</span>
        )}

        <input
          ref={inputRef}
          id={ids.inputId}
          name={name}
          type="text"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          role="spinbutton"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={currentValue ?? undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          placeholder={placeholder}
          value={draft}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className="bw-input-field__input"
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />

        {clearable && draft !== '' && !disabled && !readOnly && (
          <CloseButton
            size="sm"
            label="Clear value"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          />
        )}

        {suffix != null && suffix !== false && (
          <span className="bw-input-field__suffix">{suffix}</span>
        )}

        {showStepper && (
          <div className="bw-number-field__stepper">
            <button
              type="button"
              tabIndex={-1}
              className="bw-number-field__step-btn"
              aria-label="Decrease value"
              disabled={!canDecrement}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleStep(-1)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              tabIndex={-1}
              className="bw-number-field__step-btn"
              aria-label="Increase value"
              disabled={!canIncrement}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleStep(1)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </button>
          </div>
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
