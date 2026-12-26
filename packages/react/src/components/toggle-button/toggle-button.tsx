import {
  createContext,
  useContext,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getToggleButtonClasses,
  getToggleButtonGroupClasses,
  isToggleValueSelected,
  nextToggleGroupValue,
  type BiWorkSize,
  type ToggleButtonColor,
  type ToggleButtonGroupValue,
  type ToggleButtonOrientation,
  type ToggleButtonVariant,
} from '@biwork/core';

interface ToggleButtonGroupContextValue {
  value: ToggleButtonGroupValue;
  itemOrientation: ToggleButtonOrientation;
  variant: ToggleButtonVariant;
  color: ToggleButtonColor;
  size: BiWorkSize;
  disabled: boolean;
  toggle: (itemValue: string, event: MouseEvent<HTMLButtonElement>) => void;
}

const ToggleButtonGroupContext = createContext<ToggleButtonGroupContextValue | null>(null);

export interface ToggleButtonProps
  extends Omit<ComponentPropsWithRef<'button'>, 'onChange' | 'color' | 'value'> {
  /** Value used when rendered inside a `ToggleButtonGroup`. */
  value?: string;
  /** Controlled pressed state (standalone mode). */
  pressed?: boolean;
  /** Uncontrolled initial pressed state (standalone mode). */
  defaultPressed?: boolean;
  /** Internal layout direction (`horizontal`: icon beside text, `vertical`: icon above text). */
  orientation?: ToggleButtonOrientation;
  variant?: ToggleButtonVariant;
  color?: ToggleButtonColor;
  size?: BiWorkSize;
  iconOnly?: boolean;
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onChange?: (pressed: boolean, event: MouseEvent<HTMLButtonElement>) => void;
}

export function ToggleButton({
  value,
  pressed,
  defaultPressed = false,
  orientation,
  variant,
  color,
  size,
  iconOnly = false,
  fullWidth = false,
  disabled = false,
  startIcon,
  endIcon,
  onChange,
  onClick,
  className,
  children,
  type = 'button',
  ...rest
}: ToggleButtonProps) {
  const group = useContext(ToggleButtonGroupContext);
  const inGroup = group !== null && value !== undefined;

  const isControlled = pressed !== undefined;
  const [internalPressed, setInternalPressed] = useState(defaultPressed);

  const isPressed = inGroup
    ? isToggleValueSelected(group.value, value)
    : isControlled
      ? pressed
      : internalPressed;

  const isDisabled = disabled || Boolean(group?.disabled);
  const resolvedOrientation = orientation ?? group?.itemOrientation ?? 'horizontal';
  const resolvedVariant = variant ?? group?.variant ?? 'default';
  const resolvedColor = color ?? group?.color ?? 'primary';
  const resolvedSize = size ?? group?.size ?? 'md';

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (inGroup) {
      group.toggle(value, event);
    } else {
      const next = !isPressed;
      if (!isControlled) setInternalPressed(next);
      onChange?.(next, event);
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      type={type}
      disabled={isDisabled}
      aria-pressed={isPressed}
      className={getToggleButtonClasses(className)}
      data-pressed={isPressed ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
      data-orientation={resolvedOrientation}
      data-variant={resolvedVariant}
      data-color={resolvedColor}
      data-size={resolvedSize}
      data-icon-only={iconOnly ? 'true' : undefined}
      data-full-width={fullWidth ? 'true' : undefined}
      onClick={handleClick}
    >
      <span className="bw-toggle-button__content">
        {startIcon}
        {children}
        {endIcon}
      </span>
    </button>
  );
}

export interface ToggleButtonGroupProps
  extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue' | 'color'> {
  /** Controlled selected value (string for single mode, string[] for multiple mode). */
  value?: ToggleButtonGroupValue;
  /** Uncontrolled initial selected value. */
  defaultValue?: ToggleButtonGroupValue;
  /** Direction in which buttons are stacked. */
  orientation?: ToggleButtonOrientation;
  /** Direction of icon + text inside each button (`vertical` places icon above text). */
  itemOrientation?: ToggleButtonOrientation;
  variant?: ToggleButtonVariant;
  color?: ToggleButtonColor;
  size?: BiWorkSize;
  multiple?: boolean;
  /** Allow deselecting the last active button (defaults to `true` in `multiple`, `false` in single mode). */
  allowEmpty?: boolean;
  /** Glue adjacent buttons into one segmented control (`true` by default). */
  attached?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onChange?: (value: ToggleButtonGroupValue, event: MouseEvent<HTMLButtonElement>) => void;
}

export function ToggleButtonGroup({
  value,
  defaultValue = null,
  orientation = 'horizontal',
  itemOrientation = 'horizontal',
  variant = 'default',
  color = 'primary',
  size = 'md',
  multiple = false,
  allowEmpty,
  attached = true,
  disabled = false,
  fullWidth = false,
  onChange,
  className,
  children,
  ...rest
}: ToggleButtonGroupProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<ToggleButtonGroupValue>(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const toggle = (itemValue: string, event: MouseEvent<HTMLButtonElement>) => {
    const next = nextToggleGroupValue(currentValue, itemValue, multiple, allowEmpty);
    if (!isControlled) setInternalValue(next);
    onChange?.(next, event);
  };

  return (
    <ToggleButtonGroupContext.Provider
      value={{
        value: currentValue,
        itemOrientation,
        variant,
        color,
        size,
        disabled,
        toggle,
      }}
    >
      <div
        {...rest}
        role="group"
        className={getToggleButtonGroupClasses(className)}
        data-orientation={orientation}
        data-variant={variant}
        data-attached={attached ? 'true' : 'false'}
        data-full-width={fullWidth ? 'true' : undefined}
      >
        {children}
      </div>
    </ToggleButtonGroupContext.Provider>
  );
}
