import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import {
  getCheckboxClasses,
  getCheckboxGroupState,
  getCheckboxState,
  getNextTriState,
  toggleAllCheckboxGroup,
  type BiWorkSize,
  type CheckboxGroupOption,
  type CheckboxState,
} from '@biwork/core';

export interface CheckboxFieldProps
  extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'onChange' | 'checked' | 'defaultChecked'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  size?: BiWorkSize;
  /** Controlled checked state. */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Controlled indeterminate (mixed / partial) state. */
  indeterminate?: boolean;
  /** Enables direct 3-state cycling on click: unchecked -> checked -> indeterminate. */
  triState?: boolean;
  /** Controlled 3-state value (takes precedence over `checked`/`indeterminate` when set). */
  state?: CheckboxState;
  /** Called with next boolean checked state. */
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Called with next 3-state value (`unchecked | checked | indeterminate`). */
  onStateChange?: (state: CheckboxState) => void;
}

export function CheckboxField({
  id,
  label,
  description,
  error,
  invalid,
  size = 'md',
  checked,
  defaultChecked = false,
  indeterminate = false,
  triState = false,
  state,
  disabled = false,
  className,
  onChange,
  onStateChange,
  ...rest
}: CheckboxFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);

  const [internalState, setInternalState] = useState<CheckboxState>(() =>
    getCheckboxState(defaultChecked, indeterminate),
  );

  const isControlledState = state !== undefined;
  const isControlledChecked = checked !== undefined;

  const currentState: CheckboxState = isControlledState
    ? state
    : isControlledChecked
      ? getCheckboxState(checked, indeterminate)
      : indeterminate
        ? 'indeterminate'
        : internalState;

  const isChecked = currentState === 'checked';
  const isIndeterminate = currentState === 'indeterminate';
  const isInvalid = Boolean(invalid || error);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (triState) {
      const nextState = getNextTriState(currentState);
      if (!isControlledState && !isControlledChecked) {
        setInternalState(nextState);
      }
      if (inputRef.current) {
        inputRef.current.indeterminate = nextState === 'indeterminate';
        inputRef.current.checked = nextState === 'checked';
      }
      onStateChange?.(nextState);
      onChange?.(nextState === 'checked', event);
      return;
    }

    const nextChecked = isIndeterminate ? true : event.target.checked;
    const nextState: CheckboxState = nextChecked ? 'checked' : 'unchecked';

    if (!isControlledState && !isControlledChecked) {
      setInternalState(nextState);
    }
    onStateChange?.(nextState);
    onChange?.(nextChecked, event);
  };

  return (
    <div className="bw-checkbox-field">
      <label
        className={getCheckboxClasses(className)}
        data-size={size}
        data-state={currentState}
        data-disabled={disabled ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        htmlFor={inputId}
      >
        <input
          {...rest}
          ref={inputRef}
          id={inputId}
          type="checkbox"
          checked={isChecked}
          disabled={disabled}
          aria-checked={isIndeterminate ? 'mixed' : isChecked}
          aria-invalid={isInvalid || undefined}
          className="bw-checkbox__input"
          onChange={handleChange}
        />
        <span className="bw-checkbox__box" aria-hidden="true">
          {currentState === 'checked' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {currentState === 'indeterminate' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M5 12h14" strokeLinecap="round" />
            </svg>
          )}
        </span>
        {(label != null || description != null) && (
          <span className="bw-checkbox__content">
            {label != null && <span className="bw-checkbox__label">{label}</span>}
            {description != null && <span className="bw-checkbox__description">{description}</span>}
          </span>
        )}
      </label>

      {error != null && error !== false && (
        <p className="bw-checkbox-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface CheckboxGroupProps<T = string> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  options: ReadonlyArray<CheckboxGroupOption<T>>;
  /** Controlled selected values. */
  value?: ReadonlyArray<T>;
  /** Uncontrolled initial selected values. */
  defaultValue?: ReadonlyArray<T>;
  /** Called whenever selection changes. */
  onChange?: (values: T[]) => void;
  /** Shows a parent "Select all" checkbox with automatic indeterminate state. */
  selectAllLabel?: string;
  orientation?: 'vertical' | 'horizontal';
  size?: BiWorkSize;
  disabled?: boolean;
  className?: string;
}

export function CheckboxGroup<T = string>({
  label,
  helperText,
  error,
  options,
  value,
  defaultValue = [],
  onChange,
  selectAllLabel,
  orientation = 'vertical',
  size = 'md',
  disabled = false,
  className,
}: CheckboxGroupProps<T>) {
  const [internalValues, setInternalValues] = useState<T[]>(() => [...defaultValue]);
  const isControlled = value !== undefined;
  const currentValues = isControlled ? value : internalValues;
  const groupState = getCheckboxGroupState(currentValues, options);

  const commit = (next: T[]) => {
    if (!isControlled) {
      setInternalValues(next);
    }
    onChange?.(next);
  };

  const handleToggleAll = () => {
    if (disabled) return;
    commit(toggleAllCheckboxGroup(currentValues, options));
  };

  const handleToggleItem = (optValue: T, checked: boolean) => {
    if (disabled) return;
    const next = checked
      ? Array.from(new Set([...currentValues, optValue]))
      : currentValues.filter((v) => v !== optValue);
    commit(next);
  };

  return (
    <fieldset
      className={className ? `bw-checkbox-group ${className}` : 'bw-checkbox-group'}
      data-orientation={orientation}
      disabled={disabled}
    >
      {label != null && <legend className="bw-checkbox-group__legend">{label}</legend>}

      {selectAllLabel != null && (
        <div className="bw-checkbox-group__parent">
          <CheckboxField
            size={size}
            label={selectAllLabel}
            checked={groupState === 'checked'}
            indeterminate={groupState === 'indeterminate'}
            disabled={disabled}
            onChange={handleToggleAll}
          />
        </div>
      )}

      <div
        className="bw-checkbox-group__items"
        data-indented={selectAllLabel != null ? 'true' : undefined}
      >
        {options.map((opt) => (
          <CheckboxField
            key={String(opt.value)}
            size={size}
            label={opt.label}
            description={opt.description}
            checked={currentValues.includes(opt.value)}
            disabled={disabled || opt.disabled}
            invalid={Boolean(error)}
            onChange={(checked) => handleToggleItem(opt.value, checked)}
          />
        ))}
      </div>

      {error != null && error !== false ? (
        <p className="bw-checkbox-group__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null && <p className="bw-checkbox-group__helper">{helperText}</p>
      )}
    </fieldset>
  );
}
