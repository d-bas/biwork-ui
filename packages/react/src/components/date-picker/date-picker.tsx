import {
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  formatPickerDateTime,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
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
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (isoDate: string | null) => void;
  clearable?: boolean;
  closeOnSelect?: boolean;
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
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
  ...calendarProps
}: DatePickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const isTimeControlled = time !== undefined;
  const [internalTime, setInternalTime] = useState<string | null>(defaultTime);
  const currentTime = isTimeControlled ? time : internalTime;

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });
  const display = formatPickerDateTime(currentValue, currentTime, showTime);
  const shouldCloseOnSelect = closeOnSelect ?? !showTime;

  const handleDateChange = (iso: string) => {
    if (!isControlled) setInternalValue(iso);
    onChange?.(iso);
    if (shouldCloseOnSelect) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleTimeChange = (nextTime: string) => {
    if (!isTimeControlled) setInternalTime(nextTime);
    onTimeChange?.(nextTime);
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    if (!isControlled) setInternalValue(null);
    onChange?.(null);
    triggerRef.current?.focus();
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
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <button
          ref={triggerRef}
          id={ids.inputId}
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          disabled={disabled}
          className="bw-select-field__trigger"
        >
          <span
            className={
              display
                ? 'bw-select-field__value'
                : 'bw-select-field__value bw-select-field__placeholder'
            }
          >
            {display || placeholder || (showTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')}
          </span>
        </button>

        <span className="bw-select-field__actions">
          {clearable && currentValue && !disabled && (
            <CloseButton
              size="sm"
              label="Clear date"
              onClick={handleClear}
            />
          )}
          <span className="bw-picker__trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="4" y="5" width="16" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M4 11h16" strokeLinecap="round" />
            </svg>
          </span>
        </span>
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
