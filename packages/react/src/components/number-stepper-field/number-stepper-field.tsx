import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  clampNumber,
  formatNumberValue,
  getNumberStepperClasses,
  parseNumberInput,
  sanitizeNumberDraft,
  stepNumberValue,
  type BiWorkSize,
  type NumberStepperVariant,
} from '@biwork/core';

export interface NumberStepperFieldProps {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  variant?: NumberStepperVariant;
  size?: BiWorkSize;
  fullWidth?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Enables repeating step when holding down `−` or `+` (default `true`). */
  repeatOnHold?: boolean;
  className?: string;
}

export function NumberStepperField({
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
  defaultValue = 0,
  onValueChange,
  min,
  max,
  step = 1,
  precision,
  prefix,
  suffix,
  variant = 'joined',
  size = 'md',
  fullWidth = false,
  disabled = false,
  readOnly = false,
  repeatOnHold = true,
  className,
}: NumberStepperFieldProps) {
  const autoId = useId();
  const fieldId = id ?? `bw-num-stepper-${autoId}`;
  const isControlled = value !== undefined;

  const [internalVal, setInternalVal] = useState<number | null>(defaultValue);
  const currentValue = isControlled ? value : internalVal;
  const [draft, setDraft] = useState(() => formatNumberValue(currentValue, precision));
  const [focused, setFocused] = useState(false);

  const latestValRef = useRef<number | null>(currentValue);
  latestValRef.current = currentValue;

  const delayTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!focused) {
      setDraft(formatNumberValue(currentValue, precision));
    }
  }, [currentValue, precision, focused]);

  const stopRepeat = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  }, []);

  useEffect(() => stopRepeat, [stopRepeat]);

  const commit = useCallback(
    (next: number | null) => {
      const clamped = next !== null ? clampNumber(next, min, max) : null;
      latestValRef.current = clamped;
      if (!isControlled) setInternalVal(clamped);
      setDraft(formatNumberValue(clamped, precision));
      onValueChange?.(clamped);
    },
    [isControlled, min, max, precision, onValueChange],
  );

  const doStep = useCallback(
    (dir: 1 | -1, multiplier = 1) => {
      if (disabled || readOnly) return;
      const next = stepNumberValue(latestValRef.current, dir, {
        step,
        min,
        max,
        precision,
        multiplier,
      });
      commit(next);
    },
    [disabled, readOnly, step, min, max, precision, commit],
  );

  const startHold = (dir: 1 | -1) => {
    if (disabled || readOnly) return;
    stopRepeat();
    doStep(dir);
    if (!repeatOnHold) return;
    delayTimerRef.current = window.setTimeout(() => {
      repeatTimerRef.current = window.setInterval(() => doStep(dir), 75);
    }, 400);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeNumberDraft(event.target.value, {
      allowNegative: min === undefined || min < 0,
      allowDecimal: precision === undefined ? !Number.isInteger(step) : precision > 0,
    });
    setDraft(cleaned);
    const parsed = parseNumberInput(cleaned);
    if (parsed !== null) {
      if (!isControlled) setInternalVal(parsed);
      onValueChange?.(parsed);
    } else if (cleaned === '') {
      if (!isControlled) setInternalVal(null);
      onValueChange?.(null);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseNumberInput(draft);
    commit(parsed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      doStep(1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      doStep(-1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      doStep(1, 10);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      doStep(-1, 10);
    } else if (event.key === 'Home' && min !== undefined) {
      event.preventDefault();
      commit(min);
    } else if (event.key === 'End' && max !== undefined) {
      event.preventDefault();
      commit(max);
    }
  };

  const canDec =
    !disabled && !readOnly && (min === undefined || currentValue === null || currentValue > min);
  const canInc =
    !disabled && !readOnly && (max === undefined || currentValue === null || currentValue < max);
  const hasError = error != null && error !== false;

  return (
    <div
      className={getNumberStepperClasses(className)}
      data-size={size}
      data-variant={variant}
      data-full-width={fullWidth ? 'true' : undefined}
      data-invalid={hasError ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label htmlFor={fieldId} className="bw-input-field__label">
            {label}
            {required && <span className="bw-input-field__required">*</span>}
            {optional && !required && (
              <span className="bw-input-field__optional">{optionalText}</span>
            )}
          </label>
        </div>
      )}

      <div
        className="bw-num-stepper__control"
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
      >
        <button
          type="button"
          className="bw-num-stepper__btn bw-num-stepper__btn--dec"
          aria-label="Decrease value"
          disabled={!canDec}
          onPointerDown={(e) => {
            if (e.button === 0) startHold(-1);
          }}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onPointerCancel={stopRepeat}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M5 12h14" strokeLinecap="round" />
          </svg>
        </button>

        <div className="bw-num-stepper__center" data-invalid={hasError ? 'true' : undefined}>
          {prefix != null && prefix !== false && (
            <span className="bw-num-stepper__affix">{prefix}</span>
          )}
          <input
            id={fieldId}
            name={name}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={currentValue ?? undefined}
            aria-invalid={hasError || undefined}
            placeholder={placeholder}
            value={draft}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            className="bw-num-stepper__input"
            onFocus={() => setFocused(true)}
            onBlur={handleBlur}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          {suffix != null && suffix !== false && (
            <span className="bw-num-stepper__affix">{suffix}</span>
          )}
        </div>

        <button
          type="button"
          className="bw-num-stepper__btn bw-num-stepper__btn--inc"
          aria-label="Increase value"
          disabled={!canInc}
          onPointerDown={(e) => {
            if (e.button === 0) startHold(1);
          }}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onPointerCancel={stopRepeat}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {hasError ? (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && <p className="bw-input-field__helper">{helperText}</p>
      )}
    </div>
  );
}
