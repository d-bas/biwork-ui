import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import {
  getActionBarClasses,
  type ActionBarPlacement,
  type ActionBarVariant,
} from '@biwork/core';
import { CloseButton } from '../close-button/index.js';
import { Divider } from '../divider/index.js';

export interface ActionBarProps extends ComponentPropsWithRef<'div'> {
  /** Controls visibility. Defaults to `selectedCount > 0` when `selectedCount` is provided. */
  open?: boolean;
  /** Number of selected rows/items displayed in the badge. */
  selectedCount?: number;
  /** Text displayed next to the count badge (default `"selected"`). */
  selectionLabel?: ReactNode;
  placement?: ActionBarPlacement;
  variant?: ActionBarVariant;
  /** Renders a dismiss/clear button (`×`) when provided. */
  onClear?: (event: MouseEvent<HTMLButtonElement>) => void;
  clearLabel?: string;
  children?: ReactNode;
}

export function ActionBar({
  open,
  selectedCount,
  selectionLabel = 'selected',
  placement = 'inline',
  variant = 'surface',
  onClear,
  clearLabel = 'Clear selection',
  className,
  children,
  ...rest
}: ActionBarProps) {
  const isVisible = open ?? (selectedCount !== undefined ? selectedCount > 0 : true);
  if (!isVisible) return null;

  return (
    <div
      {...rest}
      role="region"
      aria-label="Selection actions"
      className={getActionBarClasses(className)}
      data-placement={placement}
      data-variant={variant}
    >
      {selectedCount !== undefined && (
        <>
          <div className="bw-action-bar__summary">
            <span className="bw-action-bar__count">{selectedCount}</span>
            <span className="bw-action-bar__label">{selectionLabel}</span>
          </div>
          <Divider orientation="vertical" decorative className="bw-action-bar__divider" />
        </>
      )}

      <div className="bw-action-bar__actions">{children}</div>

      {onClear && (
        <>
          <Divider orientation="vertical" decorative className="bw-action-bar__divider" />
          <CloseButton
            size="md"
            tone="inherit"
            label={clearLabel}
            title={clearLabel}
            onClick={onClear}
          />
        </>
      )}
    </div>
  );
}
