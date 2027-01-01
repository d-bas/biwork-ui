import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import {
  acquireScrollLock,
  cn,
  computeOverlayPosition,
  isTopOverlay,
  isVirtualAnchorPoint,
  pushOverlay,
  removeOverlay,
  resolveAnchorRect,
  type OverlayBackdrop,
  type OverlayLayer,
  type OverlayPlacement,
  type OverlayPosition,
  type VirtualAnchorPoint,
} from '@biwork/core';

export type OverlayAnchor =
  | Element
  | RefObject<Element | null>
  | VirtualAnchorPoint
  | null
  | undefined;

export interface OverlayProps {
  /** Controls overlay visibility. */
  open: boolean;
  /** Called when the overlay requests to close (backdrop click or Escape key). */
  onOpenChange?: (open: boolean) => void;
  /** Viewport position when no `anchor` is provided (default `"center"`). */
  position?: OverlayPosition;
  /** Flush top/bottom edge for sheets when using `position="top" | "bottom"`. */
  edge?: boolean;
  /** Optional anchor element, ref, or virtual `{ x, y }` point (e.g. context menu). */
  anchor?: OverlayAnchor;
  /** Anchored placement relative to `anchor` (12 directions, default `"bottom-start"`). */
  placement?: OverlayPlacement;
  /** Gap in pixels between anchor and overlay (default `8`). */
  offset?: number;
  /** Minimum margin in pixels from viewport edges (default `8`). */
  viewportPadding?: number;
  /** Automatically flip to the opposite side when overflowing the viewport (default `true`). */
  flip?: boolean;
  /** Automatically shift along the cross axis to stay inside the viewport (default `true`). */
  shift?: boolean;
  /** Matches the overlay width to the anchor element width (ideal for dropdowns). */
  matchAnchorWidth?: boolean;
  /** Backdrop style: `"none"`, `"dim"`, `"glass"`, or `"dim-glass"`. */
  backdrop?: OverlayBackdrop;
  /** Z-index layer token: `"dropdown"`, `"popover"`, or `"modal"`. */
  layer?: OverlayLayer;
  /** Closes when clicking the backdrop (default `true`). */
  closeOnBackdropClick?: boolean;
  /** Closes when pressing Escape on the topmost overlay (default `true`). */
  closeOnEscape?: boolean;
  /** Locks body scroll while open (defaults to `true` for viewport overlays with backdrop). */
  lockScroll?: boolean;
  /** Restores keyboard focus to the trigger element when closed (default `true`). */
  restoreFocus?: boolean;
  /** Renders into `document.body` via portal (default `true`). */
  portal?: boolean;
  /** Extra class name applied to the content wrapper. */
  className?: string;
  children?: ReactNode;
}

function unwrapAnchor(anchor: OverlayAnchor): Element | VirtualAnchorPoint | null {
  if (!anchor) return null;
  if (isVirtualAnchorPoint(anchor)) return anchor;
  if ('current' in anchor) return anchor.current;
  return anchor;
}

export function Overlay({
  open,
  onOpenChange,
  position = 'center',
  edge = false,
  anchor,
  placement = 'bottom-start',
  offset = 8,
  viewportPadding = 8,
  flip = true,
  shift = true,
  matchAnchorWidth = false,
  backdrop,
  layer,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  lockScroll,
  restoreFocus = true,
  portal = true,
  className,
  children,
}: OverlayProps) {
  const overlayId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const isAnchored = anchor != null;

  const effectiveBackdrop: OverlayBackdrop = backdrop ?? (isAnchored ? 'none' : 'dim');
  const effectiveLayer: OverlayLayer =
    layer ?? (isAnchored ? 'popover' : effectiveBackdrop === 'none' ? 'popover' : 'modal');
  const shouldLockScroll =
    lockScroll ?? (!isAnchored && effectiveBackdrop !== 'none');

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    placement: OverlayPlacement;
    width?: number;
    ready: boolean;
  }>({ top: 0, left: 0, placement, ready: !isAnchored });
  const [stackZIndex, setStackZIndex] = useState<number | undefined>(undefined);
  const onOpenChangeRef = useRef(onOpenChange);
  const closeOnEscapeRef = useRef(closeOnEscape);
  const closeOnBackdropClickRef = useRef(closeOnBackdropClick);
  onOpenChangeRef.current = onOpenChange;
  closeOnEscapeRef.current = closeOnEscape;
  closeOnBackdropClickRef.current = closeOnBackdropClick;

  const updatePosition = useCallback(() => {
    const resolvedAnchor = unwrapAnchor(anchor);
    const contentEl = contentRef.current;
    if (!resolvedAnchor || !contentEl) return;

    const anchorRect = resolveAnchorRect(resolvedAnchor);
    const matchedWidth =
      matchAnchorWidth && !isVirtualAnchorPoint(resolvedAnchor) && anchorRect.width > 0
        ? Math.round(anchorRect.width)
        : undefined;

    if (matchedWidth !== undefined) {
      contentEl.style.width = `${matchedWidth}px`;
    }

    const overlayRect = contentEl.getBoundingClientRect();
    const computed = computeOverlayPosition(
      anchorRect,
      { width: overlayRect.width, height: overlayRect.height },
      { placement, offset, viewportPadding, flip, shift },
    );

    setCoords({
      top: computed.top,
      left: computed.left,
      placement: computed.placement,
      width: matchedWidth,
      ready: true,
    });
  }, [anchor, placement, offset, viewportPadding, flip, shift, matchAnchorWidth]);

  // Overlay stack + dynamic z-index + Escape key handling
  // Runs in useLayoutEffect so nested dropdowns/popovers stack above modals before first paint.
  // Callback props live in refs so parent re-renders never reorder an open overlay above its children.
  useLayoutEffect(() => {
    if (!open) {
      setStackZIndex(undefined);
      return;
    }
    const zIndex = pushOverlay(overlayId, effectiveLayer);
    setStackZIndex(zIndex);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscapeRef.current && isTopOverlay(overlayId)) {
        event.stopPropagation();
        onOpenChangeRef.current?.(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      removeOverlay(overlayId);
    };
  }, [open, overlayId, effectiveLayer]);

  // For backdrop="none" overlays (dropdowns, popovers, menus), dismiss on outside
  // pointerdown WITHOUT rendering a click-blocking full-screen div so the user can
  // focus/click another control in a single click.
  useEffect(() => {
    if (!open || effectiveBackdrop !== 'none' || !closeOnBackdropClick) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!closeOnBackdropClickRef.current || !isTopOverlay(overlayId)) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (contentRef.current?.contains(target)) return;

      const resolvedAnchor = unwrapAnchor(anchor);
      if (
        resolvedAnchor &&
        !isVirtualAnchorPoint(resolvedAnchor) &&
        resolvedAnchor.contains(target)
      ) {
        return;
      }

      onOpenChangeRef.current?.(false);
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [open, effectiveBackdrop, closeOnBackdropClick, overlayId, anchor]);

  // Ref-counted body scroll lock
  useEffect(() => {
    if (!open || !shouldLockScroll) return;
    return acquireScrollLock();
  }, [open, shouldLockScroll]);

  // Focus restoration
  useEffect(() => {
    if (!open) return;
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    return () => {
      if (restoreFocus && triggerRef.current && triggerRef.current.isConnected) {
        triggerRef.current.focus();
      }
    };
  }, [open, restoreFocus]);

  // Anchored positioning + observers
  useLayoutEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: !isAnchored }));
      return;
    }
    if (!isAnchored) return;

    updatePosition();

    const handleUpdate = () => updatePosition();
    window.addEventListener('resize', handleUpdate);
    window.addEventListener('scroll', handleUpdate, true);

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleUpdate) : null;
    const resolvedAnchor = unwrapAnchor(anchor);
    if (ro && resolvedAnchor && !isVirtualAnchorPoint(resolvedAnchor)) {
      ro.observe(resolvedAnchor);
    }
    if (ro && contentRef.current) {
      ro.observe(contentRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('scroll', handleUpdate, true);
      ro?.disconnect();
    };
  }, [open, isAnchored, anchor, updatePosition]);

  if (!open) return null;

  const shouldRenderBackdrop = effectiveBackdrop !== 'none';

  const node = (
    <div
      className="bw-overlay-root"
      data-layer={effectiveLayer}
      data-open="true"
      style={stackZIndex !== undefined ? { zIndex: stackZIndex } : undefined}
    >
      {shouldRenderBackdrop && (
        <div
          className="bw-overlay-backdrop"
          data-backdrop={effectiveBackdrop}
          aria-hidden="true"
          onClick={closeOnBackdropClick ? () => onOpenChange?.(false) : undefined}
        />
      )}

      {isAnchored ? (
        <div
          className="bw-overlay-positioner"
          data-mode="anchored"
          data-placement={coords.placement}
          style={{
            transform: `translate3d(${coords.left}px, ${coords.top}px, 0)`,
            visibility: coords.ready ? 'visible' : 'hidden',
          }}
        >
          <div
            ref={contentRef}
            className={cn('bw-overlay-content', className)}
            style={coords.width !== undefined ? { width: `${coords.width}px` } : undefined}
          >
            {children}
          </div>
        </div>
      ) : (
        <div
          className="bw-overlay-positioner"
          data-mode="viewport"
          data-position={position}
          data-edge={edge ? 'true' : undefined}
        >
          <div ref={contentRef} className={cn('bw-overlay-content', className)}>
            {children}
          </div>
        </div>
      )}
    </div>
  );

  if (portal && typeof document !== 'undefined') {
    return createPortal(node, document.body);
  }
  return node;
}
