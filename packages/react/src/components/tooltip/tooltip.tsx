import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getTooltipBubbleWrapperClasses,
  getTooltipTriggerClasses,
  type BiWorkSize,
  type OverlayPlacement,
  type TooltipBubbleTone,
  type TooltipTrigger,
} from '@biwork/core';
import { TooltipBubble } from '../tooltip-bubble/index.js';

export interface TooltipProps {
  /** Tooltip content (text or rich JSX). */
  content: ReactNode;
  /** Direction relative to trigger (all 12 directions, default `"top"`). */
  placement?: OverlayPlacement;
  /** Visual color tone forwarded to `TooltipBubble` (default `"inverse"`). */
  tone?: TooltipBubbleTone;
  /** Size preset forwarded to `TooltipBubble` (default `"md"`). */
  size?: BiWorkSize;
  /** Shows directional arrow pointing at trigger (default `true`). */
  arrow?: boolean;
  /** Gap in pixels between trigger and tooltip (default `8`). */
  offset?: number;
  /** Trigger interaction mode (default `"hover"` — also opens on keyboard focus). */
  trigger?: TooltipTrigger;
  /** Delay before opening in ms (default `150`). */
  openDelay?: number;
  /** Delay before closing in ms (default `80`). */
  closeDelay?: number;
  /** Allows hovering & clicking inside the tooltip without closing it (default `false`). */
  interactive?: boolean;
  /** Disables tooltip completely when `true`. */
  disabled?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Extra class name for the trigger wrapper. */
  className?: string;
  /** Extra class name for the tooltip bubble. */
  bubbleClassName?: string;
  children: ReactNode;
}

export function Tooltip({
  content,
  placement = 'top',
  tone = 'inverse',
  size = 'md',
  arrow = true,
  offset = 8,
  trigger = 'hover',
  openDelay = 150,
  closeDelay = 80,
  interactive = false,
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  bubbleClassName,
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = !disabled && (isControlled ? open : internalOpen);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const scheduleOpen = useCallback(() => {
    if (disabled) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openDelay <= 0) {
      setOpenState(true);
      return;
    }
    if (openTimerRef.current !== null) return;
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setOpenState(true);
    }, openDelay);
  }, [disabled, openDelay, setOpenState]);

  const scheduleClose = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeDelay <= 0) {
      setOpenState(false);
      return;
    }
    if (closeTimerRef.current !== null) return;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setOpenState(false);
    }, closeDelay);
  }, [closeDelay, setOpenState]);

  const handleMouseEnter = () => {
    if (trigger === 'hover') scheduleOpen();
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover') scheduleClose();
  };

  const handleFocus = (_event: FocusEvent<HTMLSpanElement>) => {
    if (trigger === 'hover' || trigger === 'focus') scheduleOpen();
  };

  const handleBlur = (_event: FocusEvent<HTMLSpanElement>) => {
    if (trigger === 'hover' || trigger === 'focus') scheduleClose();
  };

  const handleClick = (_event: MouseEvent<HTMLSpanElement>) => {
    if (trigger !== 'click' || disabled) return;
    clearTimers();
    setOpenState(!isOpen);
  };

  const hasContent = content != null && content !== false && content !== '';

  return (
    <>
      <span
        ref={triggerRef}
        className={getTooltipTriggerClasses(className)}
        aria-describedby={isOpen && hasContent ? tooltipId : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onClick={handleClick}
      >
        {children}
      </span>

      {hasContent && (
        <TooltipBubble
          id={tooltipId}
          anchor={triggerRef}
          open={isOpen}
          onOpenChange={(next) => {
            clearTimers();
            setOpenState(next);
          }}
          placement={placement}
          tone={tone}
          size={size}
          arrow={arrow}
          offset={offset}
          closeOnOutsideClick={trigger === 'click'}
          className={getTooltipBubbleWrapperClasses(
            interactive ? `bw-tooltip__bubble--interactive ${bubbleClassName ?? ''}`.trim() : bubbleClassName,
          )}
          onMouseEnter={interactive && trigger === 'hover' ? scheduleOpen : undefined}
          onMouseLeave={interactive && trigger === 'hover' ? scheduleClose : undefined}
        >
          {content}
        </TooltipBubble>
      )}
    </>
  );
}
