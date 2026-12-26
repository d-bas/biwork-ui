import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  getTooltipBubbleClasses,
  type BiWorkSize,
  type OverlayPlacement,
  type TooltipBubbleRole,
  type TooltipBubbleTone,
} from '@biwork/core';
import { Overlay, type OverlayAnchor } from '../overlay/index.js';

export interface TooltipBubbleProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Arrow direction / placement relative to target (all 12 directions, default `"top"`). */
  placement?: OverlayPlacement;
  /** Visual color tone (default `"inverse"`). */
  tone?: TooltipBubbleTone;
  /** Size preset: `"sm"` (Slider value), `"md"` (Tooltip), `"lg"` (Hint). */
  size?: BiWorkSize;
  /** Shows directional arrow pointing toward target (default `true`). */
  arrow?: boolean;
  /** ARIA role (default `"tooltip"`). */
  role?: TooltipBubbleRole;
  /** Optional anchor element/ref/point. When provided, renders via `Overlay`. */
  anchor?: OverlayAnchor;
  /** Controls visibility in anchored mode (default `true` when standalone). */
  open?: boolean;
  /** Gap in pixels between anchor and bubble in anchored mode (default `8`). */
  offset?: number;
  /** Called when anchored bubble requests close (Escape / outside click). */
  onOpenChange?: (open: boolean) => void;
  /** Closes anchored bubble on outside click (default `false` so hover tooltips stay non-blocking). */
  closeOnOutsideClick?: boolean;
  children?: ReactNode;
}

export function TooltipBubble({
  placement = 'top',
  tone = 'inverse',
  size = 'md',
  arrow = true,
  role = 'tooltip',
  anchor,
  open = true,
  offset = 8,
  onOpenChange,
  closeOnOutsideClick = false,
  className,
  children,
  ...rest
}: TooltipBubbleProps) {
  const bubble = (
    <div
      {...rest}
      role={role}
      className={getTooltipBubbleClasses(className)}
      data-placement={placement}
      data-tone={tone}
      data-size={size}
      data-arrow={arrow ? 'true' : undefined}
    >
      <span className="bw-tooltip-bubble__content">{children}</span>
      {arrow && <span className="bw-tooltip-bubble__arrow" aria-hidden="true" />}
    </div>
  );

  if (anchor !== undefined) {
    return (
      <Overlay
        open={open}
        onOpenChange={onOpenChange}
        anchor={anchor}
        placement={placement}
        offset={offset}
        backdrop="none"
        layer="popover"
        closeOnBackdropClick={closeOnOutsideClick}
        restoreFocus={false}
      >
        {bubble}
      </Overlay>
    );
  }

  return open ? bubble : null;
}
