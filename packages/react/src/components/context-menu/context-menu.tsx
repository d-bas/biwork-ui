import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getContextMenuTriggerClasses,
  type OverlayPlacement,
  type VirtualAnchorPoint,
} from '@biwork/core';
import {
  Menu,
  MenuDivider,
  MenuItem,
  MenuLabel,
  MenuSubmenu,
} from '../menu/index.js';

interface ContextMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  anchor: VirtualAnchorPoint | null;
  openAt: (point: VirtualAnchorPoint) => void;
  disabled: boolean;
}

const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

export interface ContextMenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Disables custom context menu (allows the browser's native menu). */
  disabled?: boolean;
  children?: ReactNode;
}

export function ContextMenu({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
}: ContextMenuProps) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [anchor, setAnchor] = useState<VirtualAnchorPoint | null>(null);

  const isOpen = isControlled ? open : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const openAt = useCallback(
    (point: VirtualAnchorPoint) => {
      if (disabled) return;
      setAnchor(point);
      setOpen(true);
    },
    [disabled, setOpen],
  );

  const ctx = useMemo<ContextMenuContextValue>(
    () => ({ open: isOpen, setOpen, anchor, openAt, disabled }),
    [isOpen, setOpen, anchor, openAt, disabled],
  );

  return (
    <ContextMenuContext.Provider value={ctx}>{children}</ContextMenuContext.Provider>
  );
}

export interface ContextMenuTriggerProps extends ComponentPropsWithRef<'div'> {
  children?: ReactNode;
}

export function ContextMenuTrigger({
  className,
  onContextMenu,
  onKeyDown,
  children,
  ...rest
}: ContextMenuTriggerProps) {
  const ctx = useContext(ContextMenuContext);

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    onContextMenu?.(event);
    if (event.defaultPrevented || !ctx || ctx.disabled) return;
    event.preventDefault();
    ctx.openAt({ x: event.clientX, y: event.clientY });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !ctx || ctx.disabled) return;
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      ctx.openAt({
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      });
    }
  };

  return (
    <div
      {...rest}
      className={getContextMenuTriggerClasses(className)}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

export interface ContextMenuContentProps {
  placement?: OverlayPlacement;
  offset?: number;
  minWidth?: number | string;
  className?: string;
  children?: ReactNode;
}

export function ContextMenuContent({
  placement = 'bottom-start',
  offset = 2,
  minWidth,
  className,
  children,
}: ContextMenuContentProps) {
  const ctx = useContext(ContextMenuContext);
  if (!ctx) return null;

  return (
    <Menu
      open={ctx.open && !ctx.disabled}
      onOpenChange={ctx.setOpen}
      anchor={ctx.anchor}
      placement={placement}
      offset={offset}
      minWidth={minWidth}
      className={className}
    >
      {children}
    </Menu>
  );
}

export const ContextMenuItem = MenuItem;
export const ContextMenuSubmenu = MenuSubmenu;
export const ContextMenuDivider = MenuDivider;
export const ContextMenuLabel = MenuLabel;
