import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  clampSideBarWidth,
  getSideBarLayoutClasses,
  getSideBarShellClasses,
  type SideBarHoverMode,
  type SideBarSide,
  type SideBarVariant,
} from '@biwork/core';
import { Divider } from '../divider/index.js';
import { Tooltip } from '../tooltip/index.js';

interface SideBarContextValue {
  side: SideBarSide;
  collapsed: boolean;
  hoverExpanded: boolean;
  /** True when currently showing only icons (collapsed and NOT temporarily hover-expanded). */
  isIconOnly: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (next: boolean) => void;
}

const SideBarContext = createContext<SideBarContextValue | null>(null);

export function useSideBar(): SideBarContextValue | null {
  return useContext(SideBarContext);
}

/* ===== Layout Shell ===== */
export function SideBarLayout({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  return (
    <div {...rest} className={getSideBarLayoutClasses(className)}>
      {children}
    </div>
  );
}

export function SideBarMain({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'main'>) {
  return (
    <main {...rest} className={`bw-sidebar-layout__main ${className ?? ''}`.trim()}>
      {children}
    </main>
  );
}

/* ===== Root SideBar ===== */
export interface SideBarProps extends ComponentPropsWithRef<'aside'> {
  side?: SideBarSide;
  variant?: SideBarVariant;
  /** Controlled collapsed state (icon-only rail). */
  collapsed?: boolean;
  /** Uncontrolled initial collapsed state. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Expands temporarily when hovering over a collapsed sidebar. */
  expandOnHover?: boolean;
  /** `"overlay"` floats above content; `"push"` widens in document flow. */
  hoverMode?: SideBarHoverMode;
  hoverDelay?: number;
  hoverCloseDelay?: number;
  /** Expanded width in px or CSS length (default `264`). */
  width?: number | string;
  /** Collapsed rail width in px or CSS length (default `64`). */
  collapsedWidth?: number | string;
  /** Displays a circular toggle button along the inner border seam. */
  showToggle?: boolean;
  /** Enables dragging the inner edge to resize the expanded width. */
  resizable?: boolean;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (widthPx: number) => void;
  children?: ReactNode;
}

function toCssLen(v: number | string): string {
  return typeof v === 'number' ? `${v}px` : v;
}

export function SideBar({
  side = 'left',
  variant = 'surface',
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  expandOnHover = false,
  hoverMode = 'overlay',
  hoverDelay = 120,
  hoverCloseDelay = 160,
  width = 264,
  collapsedWidth = 64,
  showToggle = false,
  resizable = false,
  minWidth = 200,
  maxWidth = 420,
  onWidthChange,
  className,
  style,
  children,
  ...rest
}: SideBarProps) {
  const isControlled = collapsed !== undefined;
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const [customWidth, setCustomWidth] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  const isCollapsed = isControlled ? collapsed : internalCollapsed;
  const isIconOnly = isCollapsed && !hoverExpanded;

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

  useEffect(() => {
    if (!isCollapsed) {
      clearTimers();
      setHoverExpanded(false);
    }
  }, [isCollapsed, clearTimers]);

  const setCollapsedState = useCallback(
    (next: boolean) => {
      clearTimers();
      setHoverExpanded(false);
      if (!isControlled) setInternalCollapsed(next);
      onCollapsedChange?.(next);
    },
    [isControlled, onCollapsedChange, clearTimers],
  );

  const toggleCollapsed = useCallback(() => {
    setCollapsedState(!isCollapsed);
  }, [isCollapsed, setCollapsedState]);

  const handleMouseEnter = () => {
    if (!expandOnHover || !isCollapsed || resizing) return;
    clearTimers();
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setHoverExpanded(true);
    }, hoverDelay);
  };

  const handleMouseLeave = () => {
    if (!expandOnHover || resizing) return;
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setHoverExpanded(false);
    }, hoverCloseDelay);
  };

  const handleResizeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizable || isCollapsed) return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = shellRef.current?.getBoundingClientRect().width ?? 264;
    setResizing(true);

    const onMove = (e: globalThis.PointerEvent) => {
      const delta = side === 'left' ? e.clientX - startX : startX - e.clientX;
      const next = clampSideBarWidth(startWidth + delta, minWidth, maxWidth);
      setCustomWidth(next);
      onWidthChange?.(next);
    };

    const onUp = () => {
      setResizing(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const effectiveWidth = customWidth !== null ? `${customWidth}px` : toCssLen(width);
  const shellStyle = {
    ...style,
    '--bw-sb-width': effectiveWidth,
    '--bw-sb-collapsed-width': toCssLen(collapsedWidth),
  } as CSSProperties;

  const ctx = useMemo<SideBarContextValue>(
    () => ({
      side,
      collapsed: isCollapsed,
      hoverExpanded,
      isIconOnly,
      toggleCollapsed,
      setCollapsed: setCollapsedState,
    }),
    [side, isCollapsed, hoverExpanded, isIconOnly, toggleCollapsed, setCollapsedState],
  );

  const chevronRotate =
    side === 'left' ? (isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)') : isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';

  return (
    <SideBarContext.Provider value={ctx}>
      <div
        ref={shellRef}
        className={getSideBarShellClasses(className)}
        style={shellStyle}
        data-side={side}
        data-variant={variant}
        data-collapsed={isCollapsed ? 'true' : undefined}
        data-hover-expanded={hoverExpanded ? 'true' : undefined}
        data-hover-mode={hoverMode}
        data-resizing={resizing ? 'true' : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <aside
          {...rest}
          className="bw-sidebar"
          data-icon-only={isIconOnly ? 'true' : undefined}
        >
          {children}

          {showToggle && (
            <button
              type="button"
              className="bw-sidebar__edge-toggle"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={toggleCollapsed}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ transform: chevronRotate }}
              >
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </aside>

        {resizable && !isCollapsed && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            className="bw-sidebar__resizer"
            onPointerDown={handleResizeStart}
          />
        )}
      </div>
    </SideBarContext.Provider>
  );
}

/* ===== Header / Content / Footer ===== */
export function SideBarHeader({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  return (
    <div {...rest} className={`bw-sidebar__header ${className ?? ''}`.trim()}>
      {children}
    </div>
  );
}

export function SideBarContent({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  return (
    <nav {...rest} className={`bw-sidebar__content ${className ?? ''}`.trim()}>
      {children}
    </nav>
  );
}

export function SideBarFooter({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  return (
    <div {...rest} className={`bw-sidebar__footer ${className ?? ''}`.trim()}>
      {children}
    </div>
  );
}

/* ===== Toggle button (for Header/Footer) ===== */
export function SideBarToggle({
  className,
  label,
  ...rest
}: ComponentPropsWithRef<'button'> & { label?: string }) {
  const ctx = useContext(SideBarContext);
  const isCollapsed = ctx?.collapsed ?? false;

  return (
    <button
      {...rest}
      type="button"
      className={`bw-sidebar__toggle ${className ?? ''}`.trim()}
      aria-label={label ?? (isCollapsed ? 'Expand sidebar' : 'Pin sidebar open')}
      aria-pressed={!isCollapsed}
      onClick={(e) => {
        rest.onClick?.(e);
        if (!e.defaultPrevented) ctx?.toggleCollapsed();
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M9 4v16" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/* ===== Group ===== */
interface SideBarGroupContextValue {
  accordion: boolean;
  expandedValue: string | null;
  setItemExpanded: (key: string, nextOpen: boolean) => void;
}

const SideBarGroupContext = createContext<SideBarGroupContextValue | null>(null);
const SideBarNestedContext = createContext<boolean>(false);

export interface SideBarGroupProps extends ComponentPropsWithRef<'div'> {
  heading?: ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  /** When `true`, opening one expandable item closes any other open item in this group. */
  accordion?: boolean;
  /** Controlled expanded item `value` when `accordion` is enabled. */
  expandedValue?: string | null;
  /** Uncontrolled initial expanded item `value` when `accordion` is enabled. */
  defaultExpandedValue?: string | null;
  onExpandedValueChange?: (value: string | null) => void;
  children?: ReactNode;
}

export function SideBarGroup({
  heading,
  collapsible = false,
  defaultOpen = true,
  accordion = false,
  expandedValue,
  defaultExpandedValue = null,
  onExpandedValueChange,
  className,
  children,
  ...rest
}: SideBarGroupProps) {
  const ctx = useContext(SideBarContext);
  const [open, setOpen] = useState(defaultOpen);
  const [internalExpanded, setInternalExpanded] = useState<string | null>(defaultExpandedValue);
  const isExpandedControlled = expandedValue !== undefined;
  const activeExpanded = isExpandedControlled ? expandedValue : internalExpanded;

  const setItemExpanded = useCallback(
    (key: string, nextOpen: boolean) => {
      const next = nextOpen ? key : activeExpanded === key ? null : activeExpanded;
      if (!isExpandedControlled) setInternalExpanded(next);
      onExpandedValueChange?.(next);
    },
    [activeExpanded, isExpandedControlled, onExpandedValueChange],
  );

  const groupCtx = useMemo<SideBarGroupContextValue>(
    () => ({ accordion, expandedValue: activeExpanded, setItemExpanded }),
    [accordion, activeExpanded, setItemExpanded],
  );

  const isIconOnly = ctx?.isIconOnly ?? false;
  const effectiveOpen = isIconOnly || !collapsible ? true : open;

  return (
    <SideBarGroupContext.Provider value={groupCtx}>
      <div {...rest} className={`bw-sidebar__group ${className ?? ''}`.trim()}>
        {heading != null && heading !== false &&
          (isIconOnly ? (
            <Divider decorative className="bw-sidebar__divider" />
          ) : collapsible ? (
            <button
              type="button"
              className="bw-sidebar__group-heading"
              data-collapsible="true"
              aria-expanded={open}
              onClick={() => setOpen((p) => !p)}
            >
              <span>{heading}</span>
              <span className="bw-sidebar__chevron" data-open={open ? 'true' : 'false'} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          ) : (
            <div className="bw-sidebar__group-heading">{heading}</div>
          ))}

        {collapsible && !isIconOnly ? (
          <div className="bw-sidebar__collapse" data-open={effectiveOpen ? 'true' : 'false'}>
            <div className="bw-sidebar__collapse-inner">
              <div className="bw-sidebar__group-list">{children}</div>
            </div>
          </div>
        ) : (
          <div className="bw-sidebar__group-list">{children}</div>
        )}
      </div>
    </SideBarGroupContext.Provider>
  );
}

/* ===== Item ===== */
export interface SideBarItemProps {
  /** Optional identifier used by `SideBarGroup` when `accordion` mode is enabled. */
  value?: string;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
  end?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Optional nested navigation items (expandable section). */
  children?: ReactNode;
  /** Controlled expanded state for nested items. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Whether clicking the item toggles its nested children (default `true`). */
  expandOnClick?: boolean;
  className?: string;
}

export function SideBarItem({
  value,
  label,
  icon,
  badge,
  end,
  active = false,
  disabled = false,
  href,
  onClick,
  children,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  expandOnClick = true,
  className,
}: SideBarItemProps) {
  const autoId = useId();
  const itemKey = value ?? autoId;
  const ctx = useContext(SideBarContext);
  const groupCtx = useContext(SideBarGroupContext);
  const isNested = useContext(SideBarNestedContext);
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);

  const usesGroupAccordion = !isNested && Boolean(groupCtx?.accordion);
  const isControlled = expanded !== undefined;
  const isExpanded = isControlled
    ? expanded
    : usesGroupAccordion
      ? groupCtx?.expandedValue === itemKey
      : internalExpanded;

  const isIconOnly = ctx?.isIconOnly ?? false;
  const hasChildren = children != null && children !== false;

  const setExpandedState = (next: boolean) => {
    if (usesGroupAccordion) {
      groupCtx?.setItemExpanded(itemKey, next);
    } else if (!isControlled) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    if (hasChildren && !isIconOnly && expandOnClick) {
      setExpandedState(!isExpanded);
    }
    onClick?.(event);
  };

  const inner = (
    <>
      {icon != null && icon !== false && (
        <span className="bw-sidebar__item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {!isIconOnly && <span className="bw-sidebar__item-label">{label}</span>}
      {!isIconOnly && (end != null || badge !== undefined || hasChildren) && (
        <span className="bw-sidebar__item-end">
          {end}
          {badge !== undefined && <span className="bw-sidebar__badge">{badge}</span>}
          {hasChildren && (
            <span
              className="bw-sidebar__chevron"
              data-open={isExpanded ? 'true' : 'false'}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </span>
      )}
      {isIconOnly && badge !== undefined && (
        <span className="bw-sidebar__badge-dot" aria-hidden="true" />
      )}
    </>
  );

  const classes = `bw-sidebar__item ${className ?? ''}`.trim();

  const control = href && !disabled ? (
    <a
      href={href}
      className={classes}
      aria-current={active ? 'page' : undefined}
      aria-expanded={hasChildren && !isIconOnly ? isExpanded : undefined}
      aria-label={isIconOnly ? label : undefined}
      data-active={active ? 'true' : undefined}
      onClick={handleClick}
    >
      {inner}
    </a>
  ) : (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      aria-expanded={hasChildren && !isIconOnly ? isExpanded : undefined}
      aria-label={isIconOnly ? label : undefined}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      onClick={handleClick}
    >
      {inner}
    </button>
  );

  const wrapped = isIconOnly ? (
    <Tooltip content={label} placement={ctx?.side === 'right' ? 'left' : 'right'}>
      {control}
    </Tooltip>
  ) : (
    control
  );

  return (
    <div className="bw-sidebar__item-wrap">
      {wrapped}
      {hasChildren && !isIconOnly && (
        <SideBarNestedContext.Provider value={true}>
          <div className="bw-sidebar__collapse" data-open={isExpanded ? 'true' : 'false'}>
            <div className="bw-sidebar__collapse-inner">
              <div className="bw-sidebar__nested">{children}</div>
            </div>
          </div>
        </SideBarNestedContext.Provider>
      )}
    </div>
  );
}

/* ===== Divider ===== */
export function SideBarDivider({ className }: { className?: string }) {
  return <Divider decorative className={`bw-sidebar__divider ${className ?? ''}`.trim()} />;
}
