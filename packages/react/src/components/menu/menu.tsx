import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getMenuClasses,
  getMenuItemClasses,
  type MenuItemVariant,
  type OverlayPlacement,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { Divider } from '../divider/index.js';
import { KbdGroup } from '../kbd/index.js';
import { Overlay, type OverlayAnchor } from '../overlay/index.js';

interface MenuContextValue {
  closeAll: () => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export interface MenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Trigger element that opens the menu on click (omit when using external `anchor`). */
  trigger?: ReactNode;
  /** External anchor element, ref, or virtual `{ x, y }` point (e.g. context menu). */
  anchor?: OverlayAnchor;
  placement?: OverlayPlacement;
  offset?: number;
  minWidth?: number | string;
  className?: string;
  children?: ReactNode;
}

export function Menu({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  anchor,
  placement = 'bottom-start',
  offset = 4,
  minWidth,
  className,
  children,
}: MenuProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = isControlled ? open : internalOpen;

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const closeAll = useCallback(() => {
    setOpenState(false);
  }, [setOpenState]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const container = menuRef.current;
    if (!container) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    const items = Array.from(
      container.querySelectorAll<HTMLButtonElement>(':scope > .bw-menu__item:not(:disabled)'),
    );
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    event.preventDefault();
    event.stopPropagation();

    const dir = event.key === 'ArrowDown' ? 1 : -1;
    const nextIdx =
      currentIdx === -1
        ? dir === 1
          ? 0
          : items.length - 1
        : (currentIdx + dir + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  const resolvedAnchor = anchor ?? triggerRef;

  return (
    <>
      {trigger != null && trigger !== false && (
        <span
          ref={triggerRef}
          className="bw-menu__trigger"
          onClick={() => setOpenState(!isOpen)}
        >
          {trigger}
        </span>
      )}

      <Overlay
        open={isOpen}
        onOpenChange={setOpenState}
        anchor={resolvedAnchor}
        placement={placement}
        offset={offset}
        backdrop="none"
        layer="popover"
        closeOnBackdropClick
      >
        <Card variant="menu" padding="none">
          <div
            ref={menuRef}
            role="menu"
            className={getMenuClasses(className)}
            style={minWidth !== undefined ? { minWidth } : undefined}
            onKeyDown={handleMenuKeyDown}
          >
            <MenuContext.Provider value={{ closeAll }}>{children}</MenuContext.Provider>
          </div>
        </Card>
      </Overlay>
    </>
  );
}

export interface MenuItemProps extends Omit<ComponentPropsWithRef<'button'>, 'onSelect'> {
  icon?: ReactNode;
  shortcut?: string;
  end?: ReactNode;
  variant?: MenuItemVariant;
  closeOnSelect?: boolean;
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function MenuItem({
  icon,
  shortcut,
  end,
  variant = 'default',
  disabled = false,
  closeOnSelect = true,
  onSelect,
  onClick,
  className,
  children,
  ...rest
}: MenuItemProps) {
  const ctx = useContext(MenuContext);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    onSelect?.(event);
    onClick?.(event);
    if (closeOnSelect) ctx?.closeAll();
  };

  return (
    <button
      {...rest}
      type="button"
      role="menuitem"
      disabled={disabled}
      className={getMenuItemClasses(className)}
      data-variant={variant}
      data-disabled={disabled ? 'true' : undefined}
      onClick={handleClick}
    >
      {icon != null && icon !== false && <span className="bw-menu__icon">{icon}</span>}
      <span className="bw-menu__text">{children}</span>
      {end != null && end !== false && <span className="bw-menu__end">{end}</span>}
      {shortcut && (
        <KbdGroup
          className="bw-menu__shortcut"
          shortcut={shortcut}
          size="xs"
          variant="subtle"
        />
      )}
    </button>
  );
}

export interface MenuSubmenuProps {
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  placement?: OverlayPlacement;
  closeDelay?: number;
  className?: string;
  children?: ReactNode;
}

export function MenuSubmenu({
  label,
  icon,
  disabled = false,
  placement = 'right-start',
  closeDelay = 120,
  className,
  children,
}: MenuSubmenuProps) {
  const ctx = useContext(MenuContext);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);

  const clearTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const openSub = () => {
    if (disabled) return;
    clearTimer();
    setOpen(true);
  };

  const scheduleClose = () => {
    clearTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
    }, closeDelay);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'ArrowRight' || event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      openSub();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        className={getMenuItemClasses(className)}
        data-open={open ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        onMouseEnter={openSub}
        onMouseLeave={scheduleClose}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          clearTimer();
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
      >
        {icon != null && icon !== false && <span className="bw-menu__icon">{icon}</span>}
        <span className="bw-menu__text">{label}</span>
        <span className="bw-menu__chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <Overlay
        open={open && !disabled}
        onOpenChange={setOpen}
        anchor={triggerRef}
        placement={placement}
        offset={4}
        backdrop="none"
        layer="popover"
        closeOnBackdropClick={false}
        restoreFocus={false}
      >
        <Card variant="menu" padding="none">
          <div
            role="menu"
            className={getMenuClasses()}
            onMouseEnter={clearTimer}
            onMouseLeave={scheduleClose}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                triggerRef.current?.focus();
              }
            }}
          >
            <MenuContext.Provider
              value={{
                closeAll: () => {
                  setOpen(false);
                  ctx?.closeAll();
                },
              }}
            >
              {children}
            </MenuContext.Provider>
          </div>
        </Card>
      </Overlay>
    </>
  );
}

export function MenuDivider() {
  return <Divider className="bw-menu__divider" />;
}

export function MenuLabel({ children }: { children?: ReactNode }) {
  return <div className="bw-menu__label">{children}</div>;
}
