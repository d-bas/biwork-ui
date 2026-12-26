import {
  Fragment,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  applyOtpPaste,
  getInputOtpClasses,
  sanitizeOtpText,
  splitOtpValue,
  type BiWorkSize,
  type OtpInputType,
  type OtpVariant,
} from '@biwork/core';

export interface InputOtpFieldProps {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  /** Number of OTP character cells (default `6`). */
  length?: number;
  /** Controlled OTP string value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once all `length` cells contain a valid character. */
  onComplete?: (value: string) => void;
  type?: OtpInputType;
  variant?: OtpVariant;
  size?: BiWorkSize;
  /** Inserts a visual separator dash after this 1-based slot index (e.g. `3` for `XXX – XXX`). */
  separatorAfter?: number;
  /** Masks entered characters like a PIN password input. */
  masked?: boolean;
  uppercase?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function InputOtpField({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  length = 6,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  type = 'numeric',
  variant = 'default',
  size = 'md',
  separatorAfter,
  masked = false,
  uppercase = false,
  disabled = false,
  readOnly = false,
  className,
}: InputOtpFieldProps) {
  const autoId = useId();
  const baseId = id ?? `bw-otp-${autoId}`;
  const slotRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [internalValue, setInternalValue] = useState(defaultValue);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const slots = splitOtpValue(currentValue, length);
  const hasError = error != null && error !== false;

  const commitSlots = (nextSlots: string[]) => {
    const nextValue = nextSlots.join('');
    if (!isControlled) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    if (nextSlots.length === length && nextSlots.every((c) => c.length === 1)) {
      onComplete?.(nextValue);
    }
  };

  const focusSlot = (idx: number) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    slotRefs.current[clamped]?.focus();
    slotRefs.current[clamped]?.select();
  };

  const normalize = (raw: string): string => {
    const clean = sanitizeOtpText(raw, type);
    return uppercase ? clean.toUpperCase() : clean;
  };

  const handleChange = (idx: number, event: ChangeEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    const raw = event.target.value;

    if (!raw) {
      const next = [...slots];
      next[idx] = '';
      commitSlots(next);
      return;
    }

    const clean = normalize(raw);
    if (!clean) return;

    if (clean.length > 1) {
      // Handle browser autofill or multi-char insertion (e.g. overwriting an existing char)
      const ch = clean.length === 2 && slots[idx] ? clean.slice(-1) : null;
      if (ch && ch.length === 1) {
        const next = [...slots];
        next[idx] = ch;
        commitSlots(next);
        if (idx < length - 1) focusSlot(idx + 1);
      } else {
        const result = applyOtpPaste(slots, idx, clean, type);
        commitSlots(result.slots);
        focusSlot(result.nextIndex);
      }
      return;
    }

    const next = [...slots];
    next[idx] = clean[0]!;
    commitSlots(next);
    if (idx < length - 1) focusSlot(idx + 1);
  };

  const handleKeyDown = (idx: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      if (slots[idx]) {
        const next = [...slots];
        next[idx] = '';
        commitSlots(next);
      } else if (idx > 0) {
        const next = [...slots];
        next[idx - 1] = '';
        commitSlots(next);
        focusSlot(idx - 1);
      }
    } else if (event.key === 'Delete') {
      event.preventDefault();
      if (slots[idx]) {
        const next = [...slots];
        next[idx] = '';
        commitSlots(next);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusSlot(idx - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusSlot(idx + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusSlot(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusSlot(length - 1);
    }
  };

  const handlePaste = (idx: number, event: ClipboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    event.preventDefault();
    const raw = normalize(event.clipboardData.getData('text'));
    if (!raw) return;
    const result = applyOtpPaste(slots, idx, raw, type);
    commitSlots(result.slots);
    focusSlot(result.nextIndex);
  };

  const isGroupBoundaryStart = (idx: number) =>
    idx === 0 || (separatorAfter !== undefined && idx === separatorAfter);
  const isGroupBoundaryEnd = (idx: number) =>
    idx === length - 1 || (separatorAfter !== undefined && idx === separatorAfter - 1);

  return (
    <div
      className={getInputOtpClasses(className)}
      data-size={size}
      data-variant={variant}
      data-invalid={hasError ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label htmlFor={`${baseId}-0`} className="bw-input-field__label">
            {label}
            {required && <span className="bw-input-field__required">*</span>}
            {optional && !required && (
              <span className="bw-input-field__optional">{optionalText}</span>
            )}
          </label>
        </div>
      )}

      {name && <input type="hidden" name={name} value={currentValue} />}

      <div className="bw-otp__slots" role="group" aria-label={typeof label === 'string' ? label : 'Verification code'}>
        {slots.map((char, idx) => (
          <Fragment key={idx}>
            <input
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              id={`${baseId}-${idx}`}
              type={masked ? 'password' : 'text'}
              inputMode={type === 'numeric' ? 'numeric' : 'text'}
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${idx + 1} of ${length}`}
              aria-invalid={hasError || undefined}
              value={char}
              disabled={disabled}
              readOnly={readOnly}
              className="bw-otp__slot"
              data-filled={char ? 'true' : undefined}
              data-group-start={isGroupBoundaryStart(idx) ? 'true' : undefined}
              data-group-end={isGroupBoundaryEnd(idx) ? 'true' : undefined}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => handleChange(idx, e)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={(e) => handlePaste(idx, e)}
            />
            {separatorAfter !== undefined && idx === separatorAfter - 1 && idx < length - 1 && (
              <span className="bw-otp__separator" aria-hidden="true">
                –
              </span>
            )}
          </Fragment>
        ))}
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
