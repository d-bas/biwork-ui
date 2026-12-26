import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  getInlineSelectClasses,
  type InlineSelectSize,
  type InlineSelectTone,
  type InlineSelectVariant,
  type OverlayPlacement,
  type SelectOption,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { CloseButton } from '../close-button/index.js';
import { ListItem } from '../list/index.js';
import { Overlay } from '../overlay/index.js';

export interface InlineSelectFieldProps<T extends string = string> {
  options: ReadonlyArray<SelectOption<T>>;
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (value: T | null) => void;
  placeholder?: string;
  /** Optional muted inline label prefix (e.g. `"Status:"`). */
  prefix?: ReactNode;
  variant?: InlineSelectVariant;
  tone?: InlineSelectTone;
  size?: InlineSelectSize;
  placement?: OverlayPlacement;
  clearable?: boolean;
  disabled?: boolean;
  hideChevron?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function InlineSelectField<T extends string = string>({
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = 'Select...',
  prefix,
  variant = 'ghost',
  tone = 'default',
  size = 'inherit',
  placement = 'bottom-start',
  clearable = false,
  disabled = false,
  hideChevron = false,
  ariaLabel,
  className,
}: InlineSelectFieldProps<T>) {
  const autoId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const [internalVal, setInternalVal] = useState<T | null>(defaultValue);
  const [open, setOpen] = useState(false);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalVal;
  const selected = options.find((opt) => opt.value === currentValue);

  const select = (next: T | null) => {
    if (disabled) return;
    if (!isControlled) setInternalVal(next);
    onValueChange?.(next);
    setOpen(false);
  };

  const toggle = () => {
    if (!disabled) setOpen((p) => !p);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        role="combobox"
        aria-controls={`${autoId}-listbox`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
        tabIndex={disabled ? -1 : 0}
        className={getInlineSelectClasses(className)}
        data-variant={variant}
        data-tone={tone}
        data-size={size}
        data-open={open ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        {prefix != null && prefix !== false && (
          <span className="bw-inline-select__prefix">{prefix}</span>
        )}
        <span
          className={
            selected
              ? 'bw-inline-select__value'
              : 'bw-inline-select__value bw-inline-select__placeholder'
          }
        >
          {selected ? selected.label : placeholder}
        </span>

        {clearable && selected && !disabled && (
          <CloseButton
            size="xs"
            shape="circle"
            tone="inherit"
            label="Clear selection"
            onClick={(e) => {
              e.stopPropagation();
              select(null);
            }}
          />
        )}

        {!hideChevron && (
          <span className="bw-inline-select__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>

      <Overlay
        open={open && !disabled}
        onOpenChange={setOpen}
        anchor={triggerRef}
        placement={placement}
        offset={4}
        backdrop="none"
        layer="popover"
        closeOnBackdropClick
      >
        <Card variant="dropdown" padding="none">
          <div id={`${autoId}-listbox`} role="listbox" className="bw-inline-select__menu">
            {options.map((opt) => {
              const isSelected = opt.value === currentValue;
              return (
                <ListItem
                  key={opt.value}
                  size="sm"
                  clickable
                  selected={isSelected}
                  disabled={opt.disabled}
                  description={opt.description}
                  onClick={() => {
                    if (!opt.disabled) select(opt.value);
                  }}
                  end={
                    isSelected ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        style={{ width: '0.875rem', height: '0.875rem' }}
                      >
                        <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : undefined
                  }
                >
                  {opt.label}
                </ListItem>
              );
            })}
          </div>
        </Card>
      </Overlay>
    </>
  );
}
