import {
  useId,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getCellSwitchClasses,
  type BiWorkSize,
  type SwitchColor,
} from '@biwork/core';
import { Switch } from '../switch/index.js';

export interface CellSwitchFieldProps {
  id?: string;
  name?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event?: ChangeEvent<HTMLInputElement>) => void;
  size?: BiWorkSize;
  color?: SwitchColor;
  onText?: string;
  offText?: string;
  checkedIcon?: ReactNode;
  uncheckedIcon?: ReactNode;
  /** Applies a subtle primary tint and border when toggled ON. */
  highlightWhenChecked?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CellSwitchField({
  id,
  name,
  label,
  description,
  icon,
  error,
  invalid = false,
  checked,
  defaultChecked = false,
  onChange,
  size = 'md',
  color = 'primary',
  onText,
  offText,
  checkedIcon,
  uncheckedIcon,
  highlightWhenChecked = false,
  disabled = false,
  className,
}: CellSwitchFieldProps) {
  const autoId = useId();
  const controlId = id ?? `bw-cell-switch-${autoId}`;
  const [internalChecked, setInternalChecked] = useState(defaultChecked);

  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;
  const hasError = invalid || (error != null && error !== false);
  const isCompact = description == null || description === false;

  const setNext = (next: boolean, event?: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next, event);
  };

  const handleCellClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, label, button, a')) return;
    setNext(!isChecked);
  };

  return (
    <div className="bw-cell-switch-wrap">
      <div
        className={getCellSwitchClasses(className)}
        data-size={size}
        data-compact={isCompact ? 'true' : undefined}
        data-checked={isChecked ? 'true' : undefined}
        data-highlight={highlightWhenChecked ? 'true' : undefined}
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        onClick={handleCellClick}
      >
        {icon != null && icon !== false && (
          <span className="bw-cell-switch__start" aria-hidden="true">
            {icon}
          </span>
        )}

        <div className="bw-cell-switch__body">
          <span className="bw-cell-switch__label">{label}</span>
          {description != null && description !== false && (
            <span className="bw-cell-switch__description">{description}</span>
          )}
        </div>

        <span className="bw-cell-switch__control">
          <Switch
            id={controlId}
            name={name}
            checked={isChecked}
            onChange={(next, e) => setNext(next, e)}
            size={size}
            color={color}
            onText={onText}
            offText={offText}
            checkedIcon={checkedIcon}
            uncheckedIcon={uncheckedIcon}
            disabled={disabled}
            invalid={hasError}
            aria-label={typeof label === 'string' ? label : undefined}
          />
        </span>
      </div>

      {error != null && error !== false && (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
