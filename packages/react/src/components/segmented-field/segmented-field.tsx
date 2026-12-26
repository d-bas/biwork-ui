import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  getSegmentedFieldClasses,
  type BiWorkSize,
  type SegmentedOption,
  type SegmentedOrientation,
  type SegmentedVariant,
} from '@biwork/core';

export interface ReactSegmentedOption<T = string> extends Omit<SegmentedOption<T>, 'iconName'> {
  icon?: ReactNode;
}

export interface SegmentedFieldProps<T extends string = string> {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  options: ReadonlyArray<ReactSegmentedOption<T>>;
  /** Controlled selected value. */
  value?: T;
  /** Uncontrolled initial selected value (defaults to first enabled option). */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  variant?: SegmentedVariant;
  orientation?: SegmentedOrientation;
  size?: BiWorkSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

interface ThumbStyle {
  transform: string;
  width: number;
  height: number;
  opacity: number;
}

export function SegmentedField<T extends string = string>({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  options,
  value,
  defaultValue,
  onValueChange,
  variant = 'solid',
  orientation = 'horizontal',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className,
}: SegmentedFieldProps<T>) {
  const autoId = useId();
  const groupId = id ?? `bw-segmented-${autoId}`;
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const firstEnabled = options.find((opt) => !opt.disabled)?.value;
  const [internalValue, setInternalValue] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const [thumb, setThumb] = useState<ThumbStyle>({
    transform: 'translate(0px, 0px)',
    width: 0,
    height: 0,
    opacity: 0,
  });

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const activeIndex = options.findIndex((opt) => opt.value === currentValue);
  const hasError = error != null && error !== false;

  const measureThumb = useCallback(() => {
    const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (!activeEl) {
      setThumb((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    const next: ThumbStyle = {
      transform: `translate(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px)`,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      opacity: 1,
    };
    setThumb((prev) =>
      prev.transform === next.transform &&
      prev.width === next.width &&
      prev.height === next.height &&
      prev.opacity === next.opacity
        ? prev
        : next,
    );
  }, [activeIndex]);

  useLayoutEffect(() => {
    measureThumb();
  }, [measureThumb, options.length, size, orientation, fullWidth, variant]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measureThumb);
    ro.observe(track);
    return () => ro.disconnect();
  }, [measureThumb]);

  const selectValue = (next: T) => {
    if (disabled) return;
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  const moveFocus = (fromIdx: number, dir: 1 | -1 | 'first' | 'last') => {
    const enabled = options
      .map((opt, idx) => ({ opt, idx }))
      .filter(({ opt }) => !opt.disabled);
    if (enabled.length === 0) return;

    let targetEntry = enabled[0]!;
    if (dir === 'last') {
      targetEntry = enabled[enabled.length - 1]!;
    } else if (dir !== 'first') {
      const pos = enabled.findIndex((entry) => entry.idx === fromIdx);
      const nextPos = pos === -1 ? 0 : (pos + dir + enabled.length) % enabled.length;
      targetEntry = enabled[nextPos]!;
    }

    selectValue(targetEntry.opt.value);
    itemRefs.current[targetEntry.idx]?.focus();
  };

  const handleKeyDown = (idx: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    if (event.key === nextKey) {
      event.preventDefault();
      moveFocus(idx, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      moveFocus(idx, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocus(idx, 'first');
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocus(idx, 'last');
    }
  };

  return (
    <div
      className={getSegmentedFieldClasses(className)}
      data-size={size}
      data-variant={variant}
      data-orientation={orientation}
      data-full-width={fullWidth ? 'true' : undefined}
      data-invalid={hasError ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <span id={`${groupId}-label`} className="bw-input-field__label">
            {label}
            {required && <span className="bw-input-field__required">*</span>}
            {optional && !required && (
              <span className="bw-input-field__optional">{optionalText}</span>
            )}
          </span>
        </div>
      )}

      {name && <input type="hidden" name={name} value={currentValue ?? ''} />}

      <div
        ref={trackRef}
        role="radiogroup"
        aria-labelledby={label != null && label !== false ? `${groupId}-label` : undefined}
        aria-orientation={orientation}
        aria-invalid={hasError || undefined}
        className="bw-segmented__track"
      >
        <span
          aria-hidden="true"
          className="bw-segmented__indicator"
          style={{
            transform: thumb.transform,
            width: `${thumb.width}px`,
            height: `${thumb.height}px`,
            opacity: thumb.opacity,
          }}
        />

        {options.map((opt, idx) => {
          const isSelected = opt.value === currentValue;
          const isOptDisabled = disabled || Boolean(opt.disabled);
          const tabIndex =
            isOptDisabled
              ? -1
              : isSelected || (activeIndex === -1 && opt.value === firstEnabled)
                ? 0
                : -1;

          return (
            <button
              key={opt.value}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={tabIndex}
              disabled={isOptDisabled}
              className="bw-segmented__item"
              data-selected={isSelected ? 'true' : undefined}
              onClick={() => selectValue(opt.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            >
              {opt.icon != null && opt.icon !== false && (
                <span className="bw-segmented__icon" aria-hidden="true">
                  {opt.icon}
                </span>
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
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
