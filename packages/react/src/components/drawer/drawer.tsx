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
  getDrawerClasses,
  trapFocusOnTab,
  type DrawerSide,
  type DrawerSize,
  type OverlayBackdrop,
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

interface DrawerContextValue {
  titleId: string;
  close: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export interface DrawerProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Viewport edge the drawer docks to (default `"right"`). */
  side?: DrawerSide;
  /** Width (for `left`/`right`) or height (for `top`/`bottom`) preset (default `"md"`). */
  size?: DrawerSize;
  /** Backdrop style (default `"dim"`). */
  backdrop?: OverlayBackdrop;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  lockScroll?: boolean;
  restoreFocus?: boolean;
  trapFocus?: boolean;
  scrollable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  ariaDescribedBy?: string;
  className?: string;
  children?: ReactNode;
}

export function Drawer({
  open,
  onOpenChange,
  side = 'right',
  size = 'md',
  backdrop = 'dim',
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
}: DrawerProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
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

  return (
    <Overlay
      open={open}
      onOpenChange={onOpenChange}
      position={side}
      edge={side === 'top' || side === 'bottom'}
      backdrop={backdrop}
      layer="modal"
      closeOnBackdropClick={closeOnBackdropClick}
      closeOnEscape={closeOnEscape}
      lockScroll={lockScroll}
      restoreFocus={restoreFocus}
    >
      <div className={getDrawerClasses(className)} data-side={side} data-size={size}>
        <Card
          ref={cardRef}
          variant="dialog"
          scrollable={scrollable}
          padding={padding}
          role="dialog"
          tabIndex={-1}
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : titleId}
          aria-describedby={ariaDescribedBy}
        >
          <DrawerContext.Provider value={{ titleId, close }}>{children}</DrawerContext.Provider>
        </Card>
      </div>
    </Overlay>
  );
}

export type DrawerHeaderProps = CardHeaderProps;

export function DrawerHeader({
  closable = true,
  titleId,
  onClose,
  ...rest
}: DrawerHeaderProps) {
  const ctx = useContext(DrawerContext);
  return (
    <CardHeader
      {...rest}
      titleId={titleId ?? ctx?.titleId}
      closable={closable}
      onClose={onClose ?? ctx?.close}
    />
  );
}

export type DrawerBodyProps = CardBodyProps;

export function DrawerBody(props: DrawerBodyProps) {
  return <CardBody {...props} />;
}

export type DrawerFooterProps = CardFooterProps;

export function DrawerFooter({ align = 'end', subtle = true, ...rest }: DrawerFooterProps) {
  return <CardFooter {...rest} align={align} subtle={subtle} />;
}
