import {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  getSliderBounds,
  isRtlElement,
  percentToSliderValue,
  sliderValueToPercent,
  snapSliderValue,
  stepSliderValue,
  updateSliderRange,
  type BiWorkSize,
  type SliderMark,
  type SliderRangeValue,
  type SliderValueDisplay,
} from '@biwork/core';
import { NumberField } from '../number-field/index.js';
import { TooltipBubble } from '../tooltip-bubble/index.js';

export interface SliderProps {
  id?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  min?: number;
  max?: number;
  step?: number;
  /** Optional discrete list of allowed values (e.g. `[0, 10, 25, 50, 100]`). */
  values?: ReadonlyArray<number>;
  /** Optional tick marks & labels positioned along the track. */
  marks?: ReadonlyArray<SliderMark>;
  /** Enables two-thumb range mode (`[minValue, maxValue]`). */
  range?: boolean;
  /** Controlled single value or range tuple `[start, end]`. */
  value?: number | SliderRangeValue;
  /** Uncontrolled initial value or range tuple. */
  defaultValue?: number | SliderRangeValue;
  /** Called whenever the value or range changes. */
  onChange?: (value: number | SliderRangeValue) => void;
  /** How to display the current value: `"bubble"` (TooltipBubble), `"text"`, or `"none"`. */
  valueDisplay?: SliderValueDisplay;
  /** Keeps the TooltipBubble visible even when not hovering/dragging. */
  alwaysShowValue?: boolean;
  /** Formats displayed values (e.g. `(v) => `${v}%``). */
  formatValue?: (value: number) => string;
  /** Shows synced NumberField(s) alongside the slider. */
  withInput?: boolean;
  /** Icon rendered before the slider track. */
  startIcon?: ReactNode;
  /** Icon rendered after the slider track. */
  endIcon?: ReactNode;
  size?: BiWorkSize;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  helperText,
  error,
  min = 0,
  max = 100,
  step = 1,
  values,
  marks,
  range = false,
  value,
  defaultValue,
  onChange,
  valueDisplay = 'bubble',
  alwaysShowValue = false,
  formatValue = (v) => String(v),
  withInput = false,
  startIcon,
  endIcon,
  size = 'md',
  disabled = false,
  className,
}: SliderProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const trackRef = useRef<HTMLDivElement>(null);

  const bounds = useMemo(() => getSliderBounds(min, max, values), [min, max, values]);
  const snapOpts = useMemo(
    () => ({ min: bounds.min, max: bounds.max, step, values }),
    [bounds.min, bounds.max, step, values],
  );

  const initialValue: number | SliderRangeValue =
    defaultValue !== undefined
      ? defaultValue
      : range
        ? [bounds.min, bounds.max]
        : bounds.min;

  const [internalValue, setInternalValue] = useState<number | SliderRangeValue>(initialValue);
  const [draggingThumb, setDraggingThumb] = useState<0 | 1 | null>(null);

  const isControlled = value !== undefined;
  const rawValue = isControlled ? value : internalValue;

  const rangeValue: SliderRangeValue = Array.isArray(rawValue)
    ? [snapSliderValue(rawValue[0], snapOpts), snapSliderValue(rawValue[1], snapOpts)]
    : [bounds.min, snapSliderValue(rawValue, snapOpts)];

  const singleValue = Array.isArray(rawValue)
    ? snapSliderValue(rawValue[0], snapOpts)
    : snapSliderValue(rawValue, snapOpts);

  const startPercent = range ? sliderValueToPercent(rangeValue[0], bounds.min, bounds.max) : 0;
  const endPercent = range
    ? sliderValueToPercent(rangeValue[1], bounds.min, bounds.max)
    : sliderValueToPercent(singleValue, bounds.min, bounds.max);

  const commit = (next: number | SliderRangeValue) => {
    if (!isControlled) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const valueFromClientX = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return bounds.min;
    const rect = track.getBoundingClientRect();
    const isRtl = isRtlElement(track);
    const pct =
      rect.width > 0
        ? ((isRtl ? rect.right - clientX : clientX - rect.left) / rect.width) * 100
        : 0;
    return percentToSliderValue(pct, snapOpts);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.preventDefault();
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);

    const next = valueFromClientX(event.clientX);
    if (range) {
      const distStart = Math.abs(next - rangeValue[0]);
      const distEnd = Math.abs(next - rangeValue[1]);
      const activeThumb: 0 | 1 = distStart <= distEnd ? 0 : 1;
      setDraggingThumb(activeThumb);
      commit(updateSliderRange(rangeValue, next, activeThumb));
    } else {
      setDraggingThumb(0);
      commit(next);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || draggingThumb === null) return;
    const next = valueFromClientX(event.clientX);
    if (range) {
      commit(updateSliderRange(rangeValue, next, draggingThumb));
    } else {
      commit(next);
    }
  };

  const handlePointerUp = () => {
    setDraggingThumb(null);
  };

  const handleThumbKeyDown = (event: KeyboardEvent<HTMLDivElement>, thumbIndex: 0 | 1) => {
    if (disabled) return;
    const current = range ? rangeValue[thumbIndex] : singleValue;
    let next: number | null = null;

    const isRtl = isRtlElement(trackRef.current);
    if (event.key === 'ArrowUp' || (isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight')) {
      next = stepSliderValue(current, 1, { ...snapOpts, multiplier: event.shiftKey ? 10 : 1 });
    } else if (
      event.key === 'ArrowDown' ||
      (isRtl ? event.key === 'ArrowRight' : event.key === 'ArrowLeft')
    ) {
      next = stepSliderValue(current, -1, { ...snapOpts, multiplier: event.shiftKey ? 10 : 1 });
    } else if (event.key === 'Home') {
      next = bounds.min;
    } else if (event.key === 'End') {
      next = bounds.max;
    }

    if (next !== null) {
      event.preventDefault();
      commit(range ? updateSliderRange(rangeValue, next, thumbIndex) : next);
    }
  };

  const valueText = range
    ? `${formatValue(rangeValue[0])} – ${formatValue(rangeValue[1])}`
    : formatValue(singleValue);

  const hasMarks = Boolean(marks && marks.length > 0);
  const showBubble = valueDisplay === 'bubble';

  return (
    <div
      className={className ? `bw-slider-field ${className}` : 'bw-slider-field'}
      data-disabled={disabled ? 'true' : undefined}
    >
      {(label != null || valueDisplay === 'text') && (
        <div className="bw-slider-field__header">
          {label != null ? (
            <div className="bw-input-field__label-row">
              <label className="bw-input-field__label" htmlFor={fieldId}>
                {label}
              </label>
              {optional && <span className="bw-input-field__optional">{optionalText}</span>}
            </div>
          ) : (
            <span />
          )}
          {valueDisplay === 'text' && (
            <span className="bw-slider-field__value-text">{valueText}</span>
          )}
        </div>
      )}

      <div className="bw-slider-field__row">
        {withInput && range && (
          <div className="bw-slider-field__input-wrap">
            <NumberField
              size="sm"
              min={bounds.min}
              max={rangeValue[1]}
              step={step}
              value={rangeValue[0]}
              showStepper={false}
              disabled={disabled}
              onChange={(v) => {
                if (v !== null) commit(updateSliderRange(rangeValue, snapSliderValue(v, snapOpts), 0));
              }}
            />
          </div>
        )}

        {startIcon != null && <span className="bw-slider-field__icon">{startIcon}</span>}

        <div
          className="bw-slider"
          data-size={size}
          data-has-marks={hasMarks ? 'true' : undefined}
          data-has-bubble={showBubble ? 'true' : undefined}
          data-disabled={disabled ? 'true' : undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div ref={trackRef} className="bw-slider__track">
            <div
              className="bw-slider__fill"
              style={{ insetInlineStart: `${startPercent}%`, width: `${Math.max(0, endPercent - startPercent)}%` }}
            />

            {range ? (
              <>
                <div
                  id={fieldId}
                  role="slider"
                  tabIndex={disabled ? -1 : 0}
                  aria-label="Minimum value"
                  aria-valuemin={bounds.min}
                  aria-valuemax={rangeValue[1]}
                  aria-valuenow={rangeValue[0]}
                  aria-disabled={disabled || undefined}
                  className="bw-slider__thumb"
                  data-dragging={draggingThumb === 0 ? 'true' : undefined}
                  style={{ insetInlineStart: `${startPercent}%` }}
                  onKeyDown={(e) => handleThumbKeyDown(e, 0)}
                >
                  {showBubble && (
                    <span
                      className="bw-slider__bubble"
                      data-visible={alwaysShowValue ? 'true' : undefined}
                    >
                      <TooltipBubble size="sm" placement="top" role="status">
                        {formatValue(rangeValue[0])}
                      </TooltipBubble>
                    </span>
                  )}
                </div>

                <div
                  role="slider"
                  tabIndex={disabled ? -1 : 0}
                  aria-label="Maximum value"
                  aria-valuemin={rangeValue[0]}
                  aria-valuemax={bounds.max}
                  aria-valuenow={rangeValue[1]}
                  aria-disabled={disabled || undefined}
                  className="bw-slider__thumb"
                  data-dragging={draggingThumb === 1 ? 'true' : undefined}
                  style={{ insetInlineStart: `${endPercent}%` }}
                  onKeyDown={(e) => handleThumbKeyDown(e, 1)}
                >
                  {showBubble && (
                    <span
                      className="bw-slider__bubble"
                      data-visible={alwaysShowValue ? 'true' : undefined}
                    >
                      <TooltipBubble size="sm" placement="top" role="status">
                        {formatValue(rangeValue[1])}
                      </TooltipBubble>
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div
                id={fieldId}
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-valuemin={bounds.min}
                aria-valuemax={bounds.max}
                aria-valuenow={singleValue}
                aria-disabled={disabled || undefined}
                className="bw-slider__thumb"
                data-dragging={draggingThumb === 0 ? 'true' : undefined}
                style={{ insetInlineStart: `${endPercent}%` }}
                onKeyDown={(e) => handleThumbKeyDown(e, 0)}
              >
                {showBubble && (
                  <span
                    className="bw-slider__bubble"
                    data-visible={alwaysShowValue ? 'true' : undefined}
                  >
                    <TooltipBubble size="sm" placement="top" role="status">
                      {formatValue(singleValue)}
                    </TooltipBubble>
                  </span>
                )}
              </div>
            )}
          </div>

          {hasMarks && (
            <div className="bw-slider__marks">
              {marks!.map((mark) => {
                const pct = sliderValueToPercent(mark.value, bounds.min, bounds.max);
                const isActive = range
                  ? mark.value >= rangeValue[0] && mark.value <= rangeValue[1]
                  : mark.value <= singleValue;
                return (
                  <div
                    key={mark.value}
                    className="bw-slider__mark"
                    data-active={isActive ? 'true' : undefined}
                    style={{ insetInlineStart: `${pct}%` }}
                  >
                    <span className="bw-slider__mark-tick" />
                    {mark.label != null && (
                      <span className="bw-slider__mark-label">{mark.label}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {endIcon != null && <span className="bw-slider-field__icon">{endIcon}</span>}

        {withInput && !range && (
          <div className="bw-slider-field__input-wrap">
            <NumberField
              size="sm"
              min={bounds.min}
              max={bounds.max}
              step={step}
              value={singleValue}
              showStepper={false}
              disabled={disabled}
              onChange={(v) => {
                if (v !== null) commit(snapSliderValue(v, snapOpts));
              }}
            />
          </div>
        )}
      </div>

      {error != null && error !== false ? (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null && <p className="bw-input-field__helper">{helperText}</p>
      )}
    </div>
  );
}
