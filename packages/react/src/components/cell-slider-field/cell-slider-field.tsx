import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  clampNumber,
  formatNumberValue,
  getCellSliderClasses,
  getDecimalPrecision,
  isRtlElement,
  percentToCellSliderValue,
  stepNumberValue,
  valueToCellSliderPercent,
  type BiWorkSize,
  type CellSliderColor,
  type CellSliderThumbVisibility,
} from '@biwork/core';

export interface CellSliderFieldProps {
  id?: string;
  name?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: string;
  suffix?: string;
  formatValue?: (value: number) => ReactNode;
  size?: BiWorkSize;
  color?: CellSliderColor;
  thumbVisibility?: CellSliderThumbVisibility;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function CellSliderField({
  id,
  name,
  label,
  description,
  icon,
  error,
  invalid = false,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  precision,
  prefix = '',
  suffix = '',
  formatValue,
  size = 'md',
  color = 'primary',
  thumbVisibility = 'dimmed',
  disabled = false,
  readOnly = false,
  className,
}: CellSliderFieldProps) {
  const autoId = useId();
  const controlId = id ?? `bw-cell-slider-${autoId}`;
  const labelId = `${controlId}-label`;
  const descId = `${controlId}-desc`;
  const sliderRef = useRef<HTMLDivElement>(null);

  const [internalValue, setInternalValue] = useState<number>(() =>
    clampNumber(defaultValue ?? min, min, max),
  );
  const [dragging, setDragging] = useState(false);

  const isControlled = value !== undefined;
  const currentValue = clampNumber(isControlled ? value : internalValue, min, max);
  const percent = valueToCellSliderPercent(currentValue, min, max);
  const hasError = invalid || (error != null && error !== false);
  const hasDescription = description != null && description !== false;
  const interactive = !disabled && !readOnly;

  const formattedText = formatValue
    ? formatValue(currentValue)
    : `${prefix}${formatNumberValue(currentValue, precision)}${suffix}`;
  const ariaValueText = typeof formattedText === 'string' ? formattedText : undefined;

  const commitValue = (next: number) => {
    const clamped = clampNumber(next, min, max);
    if (clamped === currentValue) return;
    if (!isControlled) setInternalValue(clamped);
    onValueChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const isRtl = isRtlElement(el);
    const pct = ((isRtl ? rect.right - clientX : clientX - rect.left) / rect.width) * 100;
    const next = percentToCellSliderValue(pct, min, max, step, precision);
    commitValue(next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || event.button !== 0) return;
    event.preventDefault();
    sliderRef.current?.focus();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may fail in synthetic test events.
    }
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !interactive) return;
    updateFromClientX(event.clientX);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore release errors for synthetic events.
    }
    setDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const effectivePrecision =
      precision !== undefined
        ? precision
        : Math.max(getDecimalPrecision(min), getDecimalPrecision(step));
    const stepOpts = { step, min, max, precision: effectivePrecision };

    const isRtl = isRtlElement(sliderRef.current);
    if (event.key === 'ArrowUp' || (isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight')) {
      event.preventDefault();
      commitValue(stepNumberValue(currentValue, 1, { ...stepOpts, multiplier: event.shiftKey ? 10 : 1 }));
      return;
    }
    if (event.key === 'ArrowDown' || (isRtl ? event.key === 'ArrowRight' : event.key === 'ArrowLeft')) {
      event.preventDefault();
      commitValue(stepNumberValue(currentValue, -1, { ...stepOpts, multiplier: event.shiftKey ? 10 : 1 }));
      return;
    }
    switch (event.key) {
      case 'PageUp':
        event.preventDefault();
        commitValue(stepNumberValue(currentValue, 1, { ...stepOpts, multiplier: 10 }));
        break;
      case 'PageDown':
        event.preventDefault();
        commitValue(stepNumberValue(currentValue, -1, { ...stepOpts, multiplier: 10 }));
        break;
      case 'Home':
        event.preventDefault();
        commitValue(min);
        break;
      case 'End':
        event.preventDefault();
        commitValue(max);
        break;
    }
  };

  const sliderStyle = {
    '--bw-cs-pct': `${percent}%`,
  } as CSSProperties;

  return (
    <div className="bw-cell-slider-wrap">
      <div
        ref={sliderRef}
        id={controlId}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        className={getCellSliderClasses(className)}
        style={sliderStyle}
        data-size={size}
        data-color={color}
        data-thumb={thumbVisibility}
        data-has-description={hasDescription ? 'true' : undefined}
        data-dragging={dragging ? 'true' : undefined}
        data-invalid={hasError ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={ariaValueText}
        aria-labelledby={labelId}
        aria-describedby={hasDescription ? descId : undefined}
        aria-invalid={hasError || undefined}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleKeyDown}
      >
        <span className="bw-cell-slider__fill" aria-hidden="true" />
        <span className="bw-cell-slider__thumb" aria-hidden="true" />

        <div className="bw-cell-slider__content">
          <div className="bw-cell-slider__start-group">
            {icon != null && icon !== false && (
              <span className="bw-cell-slider__start" aria-hidden="true">
                {icon}
              </span>
            )}
            <div className="bw-cell-slider__body">
              <span id={labelId} className="bw-cell-slider__label">
                {label}
              </span>
              {hasDescription && (
                <span id={descId} className="bw-cell-slider__description">
                  {description}
                </span>
              )}
            </div>
          </div>

          <span className="bw-cell-slider__value">{formattedText}</span>
        </div>

        {name && <input type="hidden" name={name} value={currentValue} disabled={disabled} />}
      </div>

      {error != null && error !== false && (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
