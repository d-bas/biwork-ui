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
  getSheetClasses,
  trapFocusOnTab,
  type OverlayBackdrop,
  type SheetSide,
  type SheetSize,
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

interface SheetContextValue {
  titleId: string;
  close: () => void;
}

const SheetContext = createContext<SheetContextValue | null>(null);

export interface SheetProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Viewport edge the sheet slides from (default `"bottom"`). */
  side?: SheetSide;
  /** Height preset (default `"auto"`). */
  size?: SheetSize;
  /** Optional centered max-width (e.g. `"42rem"`). Defaults to full viewport width. */
  maxWidth?: number | string;
  /** Displays the subtle grab handle pill on the free edge (default `true`). */
  showHandle?: boolean;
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

export function Sheet({
  open,
  onOpenChange,
  side = 'bottom',
  size = 'auto',
  maxWidth,
  showHandle = true,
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
}: SheetProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);

  const close = () => onOpenChange?.(false);

  useEffect(() => {
    if (!open || !cardRef.current) return;
    focusInitialDialogElement(cardRef.current);
  }, [open]);

  const widthStyle =
    maxWidth !== undefined
      ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
      : undefined;

  return (
    <Overlay
      open={open}
      onOpenChange={onOpenChange}
      position={side}
      edge
      backdrop={backdrop}
      layer="modal"
      closeOnBackdropClick={closeOnBackdropClick}
      closeOnEscape={closeOnEscape}
      lockScroll={lockScroll}
      restoreFocus={restoreFocus}
    >
      <div
        className={getSheetClasses(className)}
        data-side={side}
        data-size={size}
        style={widthStyle}
      >
        <Card
          ref={cardRef}
          variant="dialog"
          scrollable={scrollable}
          padding={padding}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : titleId}
          aria-describedby={ariaDescribedBy}
          onKeyDown={(event) => {
            if (trapFocus && cardRef.current) {
              trapFocusOnTab(event.nativeEvent, cardRef.current);
            }
          }}
        >
          {showHandle && size !== 'full' && (
            <div className="bw-sheet__handle-wrap" aria-hidden="true">
              <span className="bw-sheet__handle" />
            </div>
          )}
          <SheetContext.Provider value={{ titleId, close }}>
            {children}
          </SheetContext.Provider>
        </Card>
      </div>
    </Overlay>
  );
}

export type SheetHeaderProps = CardHeaderProps;

export function SheetHeader({
  closable = true,
  divider = true,
  onClose,
  titleId,
  ...rest
}: SheetHeaderProps) {
  const ctx = useContext(SheetContext);

  return (
    <CardHeader
      {...rest}
      titleId={titleId ?? ctx?.titleId}
      divider={divider}
      closable={closable}
      onClose={() => {
        onClose?.();
        ctx?.close();
      }}
    />
  );
}

export function SheetBody(props: CardBodyProps) {
  return <CardBody {...props} />;
}

export function SheetFooter({ align = 'end', ...rest }: CardFooterProps) {
  return <CardFooter align={align} {...rest} />;
}
