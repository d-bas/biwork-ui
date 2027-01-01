export type OverlayPosition =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type OverlayPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

export type OverlayBackdrop = 'none' | 'dim' | 'glass' | 'dim-glass';
export type OverlayLayer = 'dropdown' | 'popover' | 'modal';

export interface VirtualAnchorPoint {
  x: number;
  y: number;
}

export interface OverlayRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface OverlaySize {
  width: number;
  height: number;
}

export interface OverlayPositionOptions {
  placement?: OverlayPlacement;
  offset?: number;
  viewportPadding?: number;
  flip?: boolean;
  shift?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
}

export interface ComputedOverlayPosition {
  top: number;
  left: number;
  placement: OverlayPlacement;
}

export function isVirtualAnchorPoint(value: unknown): value is VirtualAnchorPoint {
  return (
    typeof value === 'object' &&
    value !== null &&
    'x' in value &&
    'y' in value &&
    typeof (value as VirtualAnchorPoint).x === 'number' &&
    typeof (value as VirtualAnchorPoint).y === 'number'
  );
}

export function getVirtualAnchorRect(point: VirtualAnchorPoint): OverlayRect {
  return {
    top: point.y,
    left: point.x,
    right: point.x,
    bottom: point.y,
    width: 0,
    height: 0,
  };
}

export function resolveAnchorRect(anchor: Element | VirtualAnchorPoint): OverlayRect {
  if (isVirtualAnchorPoint(anchor)) {
    return getVirtualAnchorRect(anchor);
  }
  const rect = anchor.getBoundingClientRect();
  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
  };
}

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'center' | 'start' | 'end';

function parsePlacement(placement: OverlayPlacement): [Side, Align] {
  const [side, align] = placement.split('-') as [Side, Align | undefined];
  return [side, align ?? 'center'];
}

function flipSide(side: Side): Side {
  switch (side) {
    case 'top':
      return 'bottom';
    case 'bottom':
      return 'top';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}

function formatPlacement(side: Side, align: Align): OverlayPlacement {
  return align === 'center' ? side : (`${side}-${align}` as OverlayPlacement);
}

function coordsForPlacement(
  anchor: OverlayRect,
  overlay: OverlaySize,
  side: Side,
  align: Align,
  offset: number,
): { top: number; left: number } {
  let top = 0;
  let left = 0;

  if (side === 'top') {
    top = anchor.top - overlay.height - offset;
    left =
      align === 'start'
        ? anchor.left
        : align === 'end'
          ? anchor.right - overlay.width
          : anchor.left + (anchor.width - overlay.width) / 2;
  } else if (side === 'bottom') {
    top = anchor.bottom + offset;
    left =
      align === 'start'
        ? anchor.left
        : align === 'end'
          ? anchor.right - overlay.width
          : anchor.left + (anchor.width - overlay.width) / 2;
  } else if (side === 'left') {
    left = anchor.left - overlay.width - offset;
    top =
      align === 'start'
        ? anchor.top
        : align === 'end'
          ? anchor.bottom - overlay.height
          : anchor.top + (anchor.height - overlay.height) / 2;
  } else {
    left = anchor.right + offset;
    top =
      align === 'start'
        ? anchor.top
        : align === 'end'
          ? anchor.bottom - overlay.height
          : anchor.top + (anchor.height - overlay.height) / 2;
  }

  return { top, left };
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Pure positioning engine for anchored overlays (Popover, Dropdown, Context Menu).
 * Supports all 12 placements, auto-flip on viewport collision, and cross-axis shift.
 */
export function computeOverlayPosition(
  anchor: OverlayRect,
  overlay: OverlaySize,
  options: OverlayPositionOptions = {},
): ComputedOverlayPosition {
  const {
    placement = 'bottom-start',
    offset = 8,
    viewportPadding = 8,
    flip = true,
    shift = true,
    viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280,
    viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 720,
  } = options;

  let [side, align] = parsePlacement(placement);
  let coords = coordsForPlacement(anchor, overlay, side, align, offset);

  if (flip) {
    const overflowsSide =
      (side === 'top' && coords.top < viewportPadding) ||
      (side === 'bottom' && coords.top + overlay.height > viewportHeight - viewportPadding) ||
      (side === 'left' && coords.left < viewportPadding) ||
      (side === 'right' && coords.left + overlay.width > viewportWidth - viewportPadding);

    if (overflowsSide) {
      const opposite = flipSide(side);
      const flipped = coordsForPlacement(anchor, overlay, opposite, align, offset);
      const oppositeFitsBetter =
        (opposite === 'top' && flipped.top >= viewportPadding) ||
        (opposite === 'bottom' &&
          flipped.top + overlay.height <= viewportHeight - viewportPadding) ||
        (opposite === 'left' && flipped.left >= viewportPadding) ||
        (opposite === 'right' && flipped.left + overlay.width <= viewportWidth - viewportPadding);

      if (oppositeFitsBetter) {
        side = opposite;
        coords = flipped;
      }
    }
  }

  if (shift) {
    coords = {
      top: clamp(coords.top, viewportPadding, viewportHeight - overlay.height - viewportPadding),
      left: clamp(coords.left, viewportPadding, viewportWidth - overlay.width - viewportPadding),
    };
  }

  return {
    top: Math.round(coords.top),
    left: Math.round(coords.left),
    placement: formatPlacement(side, align),
  };
}

// ===== Shared overlay stack (Escape + dynamic stacking above parent overlays) =====
const DEFAULT_LAYER_Z_INDEX: Record<OverlayLayer, number> = {
  dropdown: 1000,
  popover: 1050,
  modal: 1100,
};

function getOverlayBaseZIndex(layer: OverlayLayer): number {
  const fallback = DEFAULT_LAYER_Z_INDEX[layer];
  if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
    return fallback;
  }
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--bw-z-${layer}`)
    .trim();
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

interface OverlayStackEntry {
  id: string;
  zIndex: number;
}

const overlayStack: OverlayStackEntry[] = [];

export function pushOverlay(id: string, layer: OverlayLayer = 'popover'): number {
  const existing = overlayStack.findIndex((entry) => entry.id === id);
  if (existing !== -1) overlayStack.splice(existing, 1);

  const baseZ = getOverlayBaseZIndex(layer);
  const maxActiveZ = overlayStack.reduce(
    (max, entry) => Math.max(max, entry.zIndex),
    -Infinity,
  );
  const zIndex = Number.isFinite(maxActiveZ) ? Math.max(baseZ, maxActiveZ + 1) : baseZ;

  overlayStack.push({ id, zIndex });
  return zIndex;
}

export function removeOverlay(id: string): void {
  const index = overlayStack.findIndex((entry) => entry.id === id);
  if (index !== -1) overlayStack.splice(index, 1);
}

export function isTopOverlay(id: string): boolean {
  return overlayStack.length > 0 && overlayStack[overlayStack.length - 1].id === id;
}

// ===== Ref-counted body scroll lock (safe for nested/stacked overlays) =====
let scrollLockCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

export function acquireScrollLock(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => undefined;
  }

  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  scrollLockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.body.style.overflow = savedBodyOverflow;
      document.body.style.paddingRight = savedBodyPaddingRight;
    }
  };
}
