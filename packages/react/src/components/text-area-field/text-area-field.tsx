import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import {
  getTextAreaFieldClasses,
  type BiWorkSize,
  type TextAreaResize,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface TextAreaFieldProps
  extends Omit<ComponentPropsWithRef<'textarea'>, 'size' | 'value' | 'defaultValue' | 'onChange'> {
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  size?: BiWorkSize;
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Automatically adjusts height to fit content between `minRows` and `maxRows`. */
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  resize?: TextAreaResize;
  clearable?: boolean;
  showCount?: boolean;
}

export function TextAreaField({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  size = 'md',
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  autoResize = false,
  minRows,
  maxRows,
  rows = 3,
  resize,
  clearable = false,
  showCount = false,
  maxLength,
  disabled = false,
  readOnly = false,
  className,
  style,
  ...rest
}: TextAreaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? `bw-textarea-${autoId}`;
  const helperId = `${fieldId}-helper`;
  const errorId = `${fieldId}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const hasError = error != null && error !== false;
  const showClear = clearable && currentValue.length > 0 && !disabled && !readOnly;
  const effectiveRows = minRows ?? rows;
  const effectiveResize: TextAreaResize = resize ?? (autoResize ? 'none' : 'vertical');

  const syncHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el || !autoResize) return;
    el.style.height = 'auto';
    const computed = window.getComputedStyle(el);
    const lineHeight = parseFloat(computed.lineHeight) || 20;
    const padY = (parseFloat(computed.paddingTop) || 0) + (parseFloat(computed.paddingBottom) || 0);
    const minH = effectiveRows * lineHeight + padY;
    const maxH = maxRows !== undefined ? maxRows * lineHeight + padY : Infinity;
    const nextH = Math.max(minH, Math.min(el.scrollHeight, maxH));
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > maxH ? 'auto' : 'hidden';
  }, [autoResize, effectiveRows, maxRows]);

  useLayoutEffect(() => {
    syncHeight();
  }, [currentValue, syncHeight]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value;
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
    onChange?.(event);
  };

  const handleClear = () => {
    if (!isControlled) setInternalValue('');
    onValueChange?.('');
    textareaRef.current?.focus();
  };

  const atLimit = maxLength !== undefined && currentValue.length >= maxLength;
  const describedBy = hasError ? errorId : helperText != null && helperText !== false ? helperId : undefined;

  return (
    <div className={getTextAreaFieldClasses(className)} data-size={size}>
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
        className="bw-textarea-field__control"
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-clearable={showClear ? 'true' : undefined}
      >
        <textarea
          {...rest}
          ref={textareaRef}
          id={fieldId}
          rows={effectiveRows}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={currentValue}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          className="bw-textarea-field__input"
          style={{ ...style, resize: effectiveResize }}
          onChange={handleChange}
        />

        {showClear && (
          <CloseButton
            className="bw-textarea-field__clear"
            size="sm"
            label="Clear text"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          />
        )}
      </div>

      {(hasError || (helperText != null && helperText !== false) || showCount) && (
        <div className="bw-textarea-field__footer">
          <div className="bw-textarea-field__message">
            {hasError ? (
              <p id={errorId} className="bw-input-field__error" role="alert">
                {error}
              </p>
            ) : (
              helperText != null &&
              helperText !== false && (
                <p id={helperId} className="bw-input-field__helper">
                  {helperText}
                </p>
              )
            )}
          </div>

          {showCount && (
            <span className="bw-textarea-field__count" data-limit={atLimit ? 'true' : undefined}>
              {maxLength !== undefined ? `${currentValue.length} / ${maxLength}` : currentValue.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
