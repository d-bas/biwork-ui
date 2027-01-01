import {
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  formatPickerRange,
  getDefaultDateRangePresets,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  normalizeDateRange,
  type BiWorkSize,
  type CalendarRange,
  type DateRangePreset,
} from '@biwork/core';
import { Calendar, type CalendarProps } from '../calendar/index.js';
import { CloseButton } from '../close-button/index.js';
import { Overlay } from '../overlay/index.js';

export interface DateRangePickerProps
  extends Omit<
    CalendarProps,
    'mode' | 'value' | 'defaultValue' | 'onChange' | 'rangeValue' | 'defaultRangeValue' | 'onRangeChange' | 'className'
  > {
  id?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  value?: CalendarRange;
  defaultValue?: CalendarRange;
  onChange?: (range: CalendarRange) => void;
  clearable?: boolean;
  closeOnComplete?: boolean;
  presets?: DateRangePreset[];
  showPresets?: boolean;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function DateRangePicker({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder = 'Start date — End date',
  value,
  defaultValue = { start: null, end: null },
  onChange,
  clearable = true,
  closeOnComplete = true,
  presets,
  showPresets = true,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
  ...calendarProps
}: DateRangePickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<CalendarRange>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });
  const display = formatPickerRange(currentValue);
  const effectivePresets = presets ?? getDefaultDateRangePresets();
  const hasPresets = showPresets && effectivePresets.length > 0;

  const handleRangeChange = (next: CalendarRange) => {
    const normalized = normalizeDateRange(next);
    if (!isControlled) setInternalValue(normalized);
    onChange?.(normalized);
    if (closeOnComplete && normalized.start && normalized.end) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    const empty: CalendarRange = { start: null, end: null };
    if (!isControlled) setInternalValue(empty);
    onChange?.(empty);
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
            {display || placeholder}
          </span>
        </button>

        <span className="bw-select-field__actions">
          {clearable && display && !disabled && (
            <CloseButton
              size="sm"
              label="Clear range"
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
        <div
          className={
            hasPresets
              ? 'bw-picker__calendar-popover bw-picker__calendar-popover--with-presets'
              : 'bw-picker__calendar-popover'
          }
        >
          <Calendar
            {...calendarProps}
            mode="range"
            rangeValue={currentValue}
            onRangeChange={handleRangeChange}
          />
          {hasPresets && (
            <div className="bw-date-range-picker__presets" role="group" aria-label="Quick presets">
              {effectivePresets.map((preset) => {
                const range = preset.getRange();
                const active =
                  currentValue.start === range.start && currentValue.end === range.end;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    className={
                      active
                        ? 'bw-date-range-picker__preset bw-date-range-picker__preset--active'
                        : 'bw-date-range-picker__preset'
                    }
                    onClick={() => handleRangeChange(range)}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Overlay>
    </div>
  );
}
