import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react';
import {
  focusInitialDialogElement,
  getDialogClasses,
  trapFocusOnTab,
  type DialogRole,
  type DialogSize,
  type OverlayBackdrop,
  type OverlayPosition,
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
import { Overlay } from '../overlay/index.js';

interface DialogContextValue {
  titleId: string;
  hasTitle: boolean;
  setHasTitle: (present: boolean) => void;
  close: () => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export interface DialogProps {
  /** Controls modal dialog visibility. */
  open: boolean;
  /** Called when the dialog requests to close (backdrop click, Escape, or header close button). */
  onOpenChange?: (open: boolean) => void;
  /** Modal width preset (default `"md"` = 500px). */
  size?: DialogSize;
  /** Viewport position (default `"center"`). */
  position?: OverlayPosition;
  /** Backdrop style (default `"dim"`). */
  backdrop?: OverlayBackdrop;
  /** ARIA role (default `"dialog"`). Use `"alertdialog"` for destructive confirmations. */
  role?: DialogRole;
  /** Closes when clicking the backdrop (default `true`). */
  closeOnBackdropClick?: boolean;
  /** Closes when pressing Escape on the topmost overlay (default `true`). */
  closeOnEscape?: boolean;
  /** Locks body scroll while open (default `true`). */
  lockScroll?: boolean;
  /** Restores focus to the trigger element on close (default `true`). */
  restoreFocus?: boolean;
  /** Traps Tab / Shift+Tab focus inside the dialog (default `true`). */
  trapFocus?: boolean;
  /** Keeps header and footer pinned while body scrolls (default `true`). */
  scrollable?: boolean;
  /** Padding preset forwarded to Card (default `"md"`). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Accessible label when no `DialogHeader` is used. */
  ariaLabel?: string;
  /** Optional id of a description element inside the dialog. */
  ariaDescribedBy?: string;
  /** Extra class name on the dialog wrapper. */
  className?: string;
  children?: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  size = 'md',
  position = 'center',
  backdrop = 'dim',
  role = 'dialog',
  closeOnBackdropClick = true,
  closeOnEscape = true,
  lockScroll = true,
  restoreFocus = true,
  trapFocus = true,
  scrollable = true,
  padding = 'md',
  ariaLabel,
  ariaDescribedBy,
  className,
  children,
}: DialogProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const hasTitleRef = useRef(false);

  const close = () => onOpenChange?.(false);

  useEffect(() => {
    if (!open) return;
    const el = cardRef.current;
    if (!el) return;

    focusInitialDialogElement(el);

    if (!trapFocus) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      trapFocusOnTab(event, el);
    };
    el.addEventListener('keydown', handleKeyDown);
    return () => {
      el.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, trapFocus]);

  const ctxValue: DialogContextValue = {
    titleId,
    get hasTitle() {
      return hasTitleRef.current;
    },
    setHasTitle: (present) => {
      hasTitleRef.current = present;
    },
    close,
  };

  return (
    <Overlay
      open={open}
      onOpenChange={onOpenChange}
      position={position}
      backdrop={backdrop}
      layer="modal"
      closeOnBackdropClick={closeOnBackdropClick}
      closeOnEscape={closeOnEscape}
      lockScroll={lockScroll}
      restoreFocus={restoreFocus}
    >
      <div className={getDialogClasses(className)} data-size={size}>
        <Card
          ref={cardRef}
          variant="dialog"
          scrollable={scrollable}
          padding={padding}
          role={role}
          tabIndex={-1}
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : titleId}
          aria-describedby={ariaDescribedBy}
        >
          <DialogContext.Provider value={ctxValue}>{children}</DialogContext.Provider>
        </Card>
      </div>
    </Overlay>
  );
}

export type DialogHeaderProps = CardHeaderProps;

export function DialogHeader({
  closable = true,
  titleId,
  onClose,
  ...rest
}: DialogHeaderProps) {
  const ctx = useContext(DialogContext);
  const resolvedTitleId = titleId ?? ctx?.titleId;

  useEffect(() => {
    if (!ctx) return;
    ctx.setHasTitle(true);
    return () => ctx.setHasTitle(false);
  }, [ctx]);

  return (
    <CardHeader
      {...rest}
      titleId={resolvedTitleId}
      closable={closable}
      onClose={onClose ?? ctx?.close}
    />
  );
}

export type DialogBodyProps = CardBodyProps;

export function DialogBody(props: DialogBodyProps) {
  return <CardBody {...props} />;
}

export type DialogFooterProps = CardFooterProps;

export function DialogFooter({ align = 'end', subtle = true, ...rest }: DialogFooterProps) {
  return <CardFooter {...rest} align={align} subtle={subtle} />;
}
