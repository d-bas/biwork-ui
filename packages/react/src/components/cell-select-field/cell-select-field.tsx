import { useRef, type MouseEvent, type ReactNode } from 'react';
import {
  getCellSelectClasses,
  type BiWorkSize,
  type InlineSelectTone,
  type InlineSelectVariant,
  type OverlayPlacement,
  type SelectOption,
} from '@biwork/core';
import { InlineSelectField } from '../inline-select-field/index.js';

export interface CellSelectFieldProps<T extends string = string> {
  name?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  options: ReadonlyArray<SelectOption<T>>;
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (value: T | null) => void;
  placeholder?: string;
  prefix?: ReactNode;
  size?: BiWorkSize;
  variant?: InlineSelectVariant;
  tone?: InlineSelectTone;
  placement?: OverlayPlacement;
  clearable?: boolean;
  hideChevron?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CellSelectField<T extends string = string>({
  name,
  label,
  description,
  icon,
  error,
  invalid = false,
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = 'Select...',
  prefix,
  size = 'md',
  variant = 'ghost',
  tone = 'default',
  placement = 'bottom-end',
  clearable = false,
  hideChevron = false,
  disabled = false,
  className,
}: CellSelectFieldProps<T>) {
  const cellRef = useRef<HTMLDivElement>(null);
  const hasError = invalid || (error != null && error !== false);
  const isCompact = description == null || description === false;

  const handleCellClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target as HTMLElement | null;
    if (!target || !event.currentTarget.contains(target)) return;
    if (target.closest('.bw-inline-select, button, a, input, [role="combobox"]')) return;
    const trigger = cellRef.current?.querySelector<HTMLElement>('.bw-inline-select');
    trigger?.focus();
    trigger?.click();
  };

  return (
    <div className="bw-cell-select-wrap">
      <div
        ref={cellRef}
        className={getCellSelectClasses(className)}
        data-size={size}
        data-compact={isCompact ? 'true' : undefined}
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        onClick={handleCellClick}
      >
        {icon != null && icon !== false && (
          <span className="bw-cell-select__start" aria-hidden="true">
            {icon}
          </span>
        )}

        <div className="bw-cell-select__body">
          <span className="bw-cell-select__label">{label}</span>
          {description != null && description !== false && (
            <span className="bw-cell-select__description">{description}</span>
          )}
        </div>

        <span className="bw-cell-select__control">
          <InlineSelectField
            options={options}
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            placeholder={placeholder}
            prefix={prefix}
            size={size}
            variant={variant}
            tone={tone}
            placement={placement}
            clearable={clearable}
            hideChevron={hideChevron}
            disabled={disabled}
            ariaLabel={typeof label === 'string' ? label : undefined}
          />
        </span>

        {name && (
          <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
        )}
      </div>

      {error != null && error !== false && (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
