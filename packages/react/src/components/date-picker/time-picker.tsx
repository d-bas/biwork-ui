import {
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  buildTimeSlots,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  type BiWorkSize,
  type CalendarTimeRange,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { CloseButton } from '../close-button/index.js';
import { Overlay } from '../overlay/index.js';

export interface TimePickerProps {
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
  onChange?: (time: string | null) => void;
  /** Step in minutes (default `30`). Overridden by `timeOptions`. */
  timeStep?: number;
  /** Explicit list of selectable `"HH:mm"` options. */
  timeOptions?: ReadonlyArray<string>;
  /** Blocked `"HH:mm"` time intervals. */
  disabledTimeRanges?: ReadonlyArray<CalendarTimeRange>;
  clearable?: boolean;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function TimePicker({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder = 'HH:mm',
  value,
  defaultValue = null,
  onChange,
  timeStep = 30,
  timeOptions,
  disabledTimeRanges,
  clearable = true,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
}: TimePickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });

  const slots = useMemo(
    () => buildTimeSlots(timeStep, disabledTimeRanges, timeOptions),
    [timeStep, disabledTimeRanges, timeOptions],
  );

  const handleSelect = (slotValue: string, slotDisabled: boolean) => {
    if (slotDisabled) return;
    if (!isControlled) setInternalValue(slotValue);
    onChange?.(slotValue);
    setOpen(false);
    triggerRef.current?.focus();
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
          aria-haspopup="listbox"
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          disabled={disabled}
          className="bw-select-field__trigger"
        >
          <span
            className={
              currentValue
                ? 'bw-select-field__value'
                : 'bw-select-field__value bw-select-field__placeholder'
            }
          >
            {currentValue || placeholder}
          </span>
        </button>

        <span className="bw-select-field__actions">
          {clearable && currentValue && !disabled && (
            <CloseButton
              size="sm"
              label="Clear time"
              onClick={handleClear}
            />
          )}
          <span className="bw-picker__trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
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
        matchAnchorWidth
        layer="dropdown"
        backdrop="none"
      >
        <Card variant="dropdown" padding="none">
          <div className="bw-time-picker__popover" role="listbox">
            <div className="bw-time-picker__list">
              {slots.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  role="option"
                  aria-selected={currentValue === slot.value}
                  disabled={slot.disabled}
                  className="bw-calendar__time-slot"
                  data-selected={currentValue === slot.value ? 'true' : undefined}
                  onClick={() => handleSelect(slot.value, slot.disabled)}
                >
                  {slot.value}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </Overlay>
    </div>
  );
}
