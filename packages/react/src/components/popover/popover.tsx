import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getPopoverClasses,
  type CardPadding,
  type OverlayBackdrop,
  type OverlayPlacement,
  type PopoverRole,
} from '@biwork/core';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  type CardBodyProps,
  type CardFooterProps,
  type CardHeaderProps,
} from '../card/index.js';
import { Overlay, type OverlayAnchor } from '../overlay/index.js';

interface PopoverContextValue {
  titleId: string;
  close: () => void;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

export interface PopoverProps {
  /** Built-in trigger element (toggles popover on click). Omit if providing `anchor`. */
  trigger?: ReactNode;
  /** External anchor element, ref, or virtual `{ x, y }` point. */
  anchor?: OverlayAnchor;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state (default `false`). */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Placement relative to trigger or anchor (12 directions, default `"bottom-start"`). */
  placement?: OverlayPlacement;
  /** Gap in pixels between anchor and popover (default `8`). */
  offset?: number;
  /** Automatically flip on viewport collision (default `true`). */
  flip?: boolean;
  /** Automatically shift along cross axis (default `true`). */
  shift?: boolean;
  /** Matches popover width to the anchor element width. */
  matchAnchorWidth?: boolean;
  /** Backdrop style (default `"none"`). Supports `"dim"`, `"glass"`, `"dim-glass"`. */
  backdrop?: OverlayBackdrop;
  /** Closes when clicking outside (default `true`). */
  closeOnOutsideClick?: boolean;
  /** Closes when pressing Escape (default `true`). */
  closeOnEscape?: boolean;
  /** Restores focus to trigger on close (default `true`). */
  restoreFocus?: boolean;
  /** Makes Body scrollable while keeping Header/Footer pinned. */
  scrollable?: boolean;
  /** Padding preset forwarded to Card (default `"sm"`). */
  padding?: CardPadding;
  /** ARIA role (default `"dialog"`). */
  role?: PopoverRole;
  /** Accessible label when no `PopoverHeader` is rendered. */
  ariaLabel?: string;
  /** Optional width (number in px or CSS length string). */
  width?: number | string;
  /** Extra class name on the popover container. */
  className?: string;
  children?: ReactNode;
}

export function Popover({
  trigger,
  anchor,
  open,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  offset = 8,
  flip = true,
  shift = true,
  matchAnchorWidth = false,
  backdrop = 'none',
  closeOnOutsideClick = true,
  closeOnEscape = true,
  restoreFocus = true,
  scrollable = false,
  padding = 'sm',
  role = 'dialog',
  ariaLabel,
  width,
  className,
  children,
}: PopoverProps) {
  const titleId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  const close = () => setOpen(false);

  const handleTriggerClick = (event: MouseEvent<HTMLSpanElement>) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(':disabled, [aria-disabled="true"]')) return;
    setOpen(!isOpen);
  };

  const resolvedAnchor: OverlayAnchor = anchor !== undefined ? anchor : triggerRef;
  const widthStyle =
    width !== undefined
      ? { width: typeof width === 'number' ? `${width}px` : width, maxWidth: '100%' }
      : undefined;

  return (
    <>
      {trigger != null && (
        <span ref={triggerRef} className="bw-popover-trigger" onClick={handleTriggerClick}>
          {trigger}
        </span>
      )}

      <Overlay
        open={isOpen}
        onOpenChange={setOpen}
        anchor={resolvedAnchor}
        placement={placement}
        offset={offset}
        flip={flip}
        shift={shift}
        matchAnchorWidth={matchAnchorWidth}
        backdrop={backdrop}
        layer="popover"
        closeOnBackdropClick={closeOnOutsideClick}
        closeOnEscape={closeOnEscape}
        restoreFocus={restoreFocus}
      >
        <div
          className={getPopoverClasses(className)}
          data-match-width={matchAnchorWidth ? 'true' : undefined}
          style={widthStyle}
        >
          <Card
            variant="popover"
            padding={padding}
            scrollable={scrollable}
            role={role}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : titleId}
          >
            <PopoverContext.Provider value={{ titleId, close }}>
              {children}
            </PopoverContext.Provider>
          </Card>
        </div>
      </Overlay>
    </>
  );
}

export type PopoverHeaderProps = CardHeaderProps;

export function PopoverHeader({
  divider = false,
  closable = false,
  titleId,
  onClose,
  ...rest
}: PopoverHeaderProps) {
  const ctx = useContext(PopoverContext);
  return (
    <CardHeader
      {...rest}
      titleId={titleId ?? ctx?.titleId}
      divider={divider}
      closable={closable}
      onClose={onClose ?? ctx?.close}
    />
  );
}

export type PopoverBodyProps = CardBodyProps;

export function PopoverBody(props: PopoverBodyProps) {
  return <CardBody {...props} />;
}

export type PopoverFooterProps = CardFooterProps;

export function PopoverFooter({
  align = 'end',
  divider = false,
  ...rest
}: PopoverFooterProps) {
  return <CardFooter {...rest} align={align} divider={divider} />;
}
