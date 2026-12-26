import type {
  ComponentPropsWithRef,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from 'react';
import {
  getChipClasses,
  type BiWorkSize,
  type ChipColor,
  type ChipShape,
  type ChipVariant,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';

export interface ChipProps extends Omit<ComponentPropsWithRef<'span'>, 'color' | 'onClick'> {
  variant?: ChipVariant;
  color?: ChipColor;
  size?: BiWorkSize;
  shape?: ChipShape;
  start?: ReactNode;
  end?: ReactNode;
  selected?: boolean;
  clickable?: boolean;
  disabled?: boolean;
  /** Renders a dismiss (`×`) button when provided. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  removeLabel?: string;
  onClick?: (event: MouseEvent<HTMLSpanElement>) => void;
}

export function Chip({
  variant = 'soft',
  color = 'neutral',
  size = 'md',
  shape = 'pill',
  start,
  end,
  selected = false,
  clickable = false,
  disabled = false,
  onRemove,
  removeLabel = 'Remove',
  onClick,
  onKeyDown,
  className,
  children,
  ...rest
}: ChipProps) {
  const isInteractive = !disabled && (clickable || Boolean(onClick));

  const handleClick = (event: MouseEvent<HTMLSpanElement>) => {
    if (disabled) return;
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented || !isInteractive) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.(event as unknown as MouseEvent<HTMLSpanElement>);
    }
  };

  return (
    <span
      {...rest}
      role={isInteractive ? 'button' : rest.role}
      tabIndex={isInteractive && rest.tabIndex === undefined ? 0 : rest.tabIndex}
      aria-pressed={isInteractive ? selected : undefined}
      aria-disabled={disabled || undefined}
      className={getChipClasses(className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-shape={shape}
      data-selected={selected ? 'true' : undefined}
      data-clickable={isInteractive ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {start != null && start !== false && <span className="bw-chip__start">{start}</span>}
      <span className="bw-chip__label">{children}</span>
      {end != null && end !== false && <span className="bw-chip__end">{end}</span>}
      {onRemove && (
        <CloseButton
          className="bw-chip__remove"
          size="xs"
          shape="circle"
          tone="inherit"
          label={removeLabel}
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onRemove(e);
          }}
        />
      )}
    </span>
  );
}
