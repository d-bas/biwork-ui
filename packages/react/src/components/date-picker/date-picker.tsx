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
  formatPickerDateTime,
  getDatePickerValidationMessage,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  parsePickerInput,
  resolveCalendarLabels,
  type BiWorkSize,
} from '@biwork/core';
import { Calendar, type CalendarProps } from '../calendar/index.js';
import { CloseButton } from '../close-button/index.js';
import { Overlay } from '../overlay/index.js';

export interface DatePickerProps
  extends Omit<
    CalendarProps,
    'mode' | 'rangeValue' | 'defaultRangeValue' | 'onRangeChange' | 'onChange' | 'value' | 'defaultValue' | 'className'
  > {
  id?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  /** Custom error message shown when a keyboard-entered date fails validation. */
  invalidDateMessage?: ReactNode;
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (isoDate: string | null) => void;
  clearable?: boolean;
  closeOnSelect?: boolean;
  /** Disables keyboard typing while keeping calendar popover selection active. */
  readOnly?: boolean;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function DatePicker({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  invalidDateMessage,
  placeholder,
  value,
  defaultValue = null,
  onChange,
  showTime = false,
  time,
  defaultTime = '09:00',
  onTimeChange,
  clearable = true,
  closeOnSelect,
  readOnly = false,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
  labels,
  minDate,
  maxDate,
  disabledDates,
  ...calendarProps
}: DatePickerProps) {
  const resolvedLabels = resolveCalendarLabels(labels);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const isTimeControlled = time !== undefined;
  const [internalTime, setInternalTime] = useState<string | null>(defaultTime);
  const currentTime = isTimeControlled ? time : internalTime;

  const display = formatPickerDateTime(currentValue, currentTime, showTime);
  const prevDisplayRef = useRef(display);
  const [draft, setDraft] = useState<string>(display);
  const [validationError, setValidationError] = useState<ReactNode>(null);

  useEffect(() => {
    if (display !== prevDisplayRef.current) {
      prevDisplayRef.current = display;
      setDraft(display);
      setValidationError(null);
    }
  }, [display]);

  const effectiveError = error ?? validationError;
  const hasError = Boolean(effectiveError);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });
  const shouldCloseOnSelect = closeOnSelect ?? !showTime;

  const commitDraft = (raw: string): boolean => {
    const result = parsePickerInput(raw, {
      showTime,
      minDate,
      maxDate,
      disabledDates,
    });

    if (!result.valid) {
      const msg =
        invalidDateMessage ??
        getDatePickerValidationMessage(result.reason ?? 'invalid_format', showTime);
      setValidationError(msg);
      return false;
    }

    setValidationError(null);
    if (result.date !== currentValue) {
      if (!isControlled) setInternalValue(result.date);
      onChange?.(result.date);
    }
    if (showTime && result.time && result.time !== currentTime) {
      if (!isTimeControlled) setInternalTime(result.time);
      onTimeChange?.(result.time);
    }
    setDraft(formatPickerDateTime(result.date, result.time ?? currentTime, showTime));
    return true;
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setDraft(next);
    if (validationError) {
      const check = parsePickerInput(next, { showTime, minDate, maxDate, disabledDates });
      if (check.valid) {
        setValidationError(null);
      }
    }
  };

  const handleInputBlur = () => {
    if (!readOnly && !disabled) {
      commitDraft(draft);
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (event.key === 'Enter') {
      if (!readOnly) {
        const ok = commitDraft(draft);
        if (ok) setOpen(false);
      } else {
        setOpen((prev) => !prev);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
      setDraft(display);
      setValidationError(null);
    } else if (event.key === 'ArrowDown' && !open) {
      event.preventDefault();
      setOpen(true);
    }
  };

  const handleDateChange = (iso: string) => {
    setValidationError(null);
    if (!isControlled) setInternalValue(iso);
    onChange?.(iso);
    setDraft(formatPickerDateTime(iso, currentTime, showTime));
    if (shouldCloseOnSelect) {
      setOpen(false);
      inputRef.current?.focus();
    }
  };

  const handleTimeChange = (nextTime: string) => {
    if (!isTimeControlled) setInternalTime(nextTime);
    onTimeChange?.(nextTime);
    setDraft(formatPickerDateTime(currentValue, nextTime, showTime));
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    setValidationError(null);
    setDraft('');
    if (!isControlled) setInternalValue(null);
    onChange?.(null);
    inputRef.current?.focus();
  };

  const handleToggleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    setOpen((prev) => !prev);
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
        ref={controlRef}
        className={getInputControlClasses('bw-select-field__control')}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
        onClick={() => {
          if (disabled) return;
          if (readOnly) {
            setOpen((prev) => !prev);
          } else {
            inputRef.current?.focus();
          }
        }}
      >
        <input
          ref={inputRef}
          id={ids.inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          inputMode={showTime ? 'text' : 'numeric'}
          readOnly={readOnly}
          disabled={disabled}
          value={draft}
          placeholder={placeholder || (showTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-autocomplete="none"
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          className="bw-picker__input"
          onBlur={handleInputBlur}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
        />

        <span className="bw-select-field__actions">
          {clearable && (currentValue || draft) && !disabled && (
            <CloseButton
              size="sm"
              label={resolvedLabels.clearDate}
              onClick={handleClear}
            />
          )}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={resolvedLabels.selectMonth}
            className="bw-picker__toggle-btn"
            onClick={handleToggleOpen}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="4" y="5" width="16" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M4 11h16" strokeLinecap="round" />
            </svg>
          </button>
        </span>
      </div>

      {hasError ? (
        <p id={ids.errorId} className="bw-input-field__error" role="alert">
          {effectiveError}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && (
          <p id={ids.helperId} className="bw-input-field__helper">
            {helperText}
          </p>
        )
      )}

      <Overlay
        open={open}
        onOpenChange={setOpen}
        anchor={controlRef}
        placement="bottom-start"
        offset={4}
        layer="dropdown"
        backdrop="none"
      >
        <div className="bw-picker__calendar-popover">
          <Calendar
            {...calendarProps}
            labels={labels}
            minDate={minDate}
            maxDate={maxDate}
            disabledDates={disabledDates}
            mode="single"
            value={currentValue}
            onChange={handleDateChange}
            showTime={showTime}
            time={currentTime}
            onTimeChange={handleTimeChange}
          />
        </div>
      </Overlay>
    </div>
  );
}
