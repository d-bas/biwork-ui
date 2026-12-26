import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  isValidHex,
  normalizeHex,
  type BiWorkSize,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';
import { ColorPicker, type ColorPickerProps } from '../color-picker/index.js';
import { Overlay } from '../overlay/index.js';

export interface ColorFieldProps extends Omit<ColorPickerProps, 'value' | 'defaultValue' | 'onChange' | 'bordered' | 'className'> {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Controlled HEX color value (`null` or `""` when empty). */
  value?: string | null;
  /** Uncontrolled initial HEX color value. */
  defaultValue?: string | null;
  onChange?: (hex: string | null) => void;
  clearable?: boolean;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function ColorField({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  placeholder = '#RRGGBB',
  value,
  defaultValue = '#3241ff',
  onChange,
  clearable = true,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
  ...pickerProps
}: ColorFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(
    defaultValue ? normalizeHex(defaultValue) : null,
  );
  const currentValue = isControlled ? (value ? normalizeHex(value) : null) : internalValue;
  const [draft, setDraft] = useState(currentValue ?? '');

  useEffect(() => {
    setDraft(currentValue ?? '');
  }, [currentValue]);

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });

  const commit = (next: string | null) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw.trim() === '') {
      commit(null);
      return;
    }
    if (isValidHex(raw)) {
      commit(normalizeHex(raw));
    }
  };

  const handleBlur = () => {
    if (draft.trim() === '') {
      commit(null);
      setDraft('');
      return;
    }
    if (isValidHex(draft)) {
      const norm = normalizeHex(draft);
      commit(norm);
      setDraft(norm);
    } else {
      setDraft(currentValue ?? '');
    }
  };

  const handleClear = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled) return;
    commit(null);
    setDraft('');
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
        ref={controlRef}
        className={getInputControlClasses()}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
      >
        <button
          type="button"
          className="bw-color-field__swatch-btn bw-color-picker__checker"
          aria-label="Open color picker"
          aria-expanded={open}
          aria-haspopup="dialog"
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
        >
          <div
            className="bw-color-picker__preview-fill"
            style={{ backgroundColor: currentValue ?? 'transparent' }}
          />
        </button>

        <input
          ref={inputRef}
          id={ids.inputId}
          name={name}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={draft}
          required={required}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          className="bw-input-field__input bw-color-field__input"
          onChange={handleInputChange}
          onBlur={handleBlur}
        />

        {clearable && currentValue && !disabled && (
          <CloseButton
            size="sm"
            label="Clear color"
            onClick={handleClear}
          />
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

      <Overlay
        open={open}
        onOpenChange={setOpen}
        anchor={controlRef}
        placement="bottom-start"
        offset={4}
        layer="dropdown"
        backdrop="none"
      >
        <div className="bw-color-picker__popover">
          <ColorPicker
            {...pickerProps}
            value={currentValue ?? '#3241ff'}
            onChange={(hex) => {
              commit(hex);
              setDraft(hex);
            }}
          />
        </div>
      </Overlay>
    </div>
  );
}
