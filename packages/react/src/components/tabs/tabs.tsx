import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  getTabClasses,
  getTabsClasses,
  type BiWorkSize,
  type TabsOrientation,
  type TabsVariant,
} from '@biwork/core';

interface TabsContextValue {
  baseId: string;
  value: string;
  orientation: TabsOrientation;
  variant: TabsVariant;
  select: (next: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export interface TabsProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  /** Controlled active tab value. */
  value?: string;
  /** Uncontrolled initial active tab value. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  orientation?: TabsOrientation;
  variant?: TabsVariant;
  size?: BiWorkSize;
  fullWidth?: boolean;
}

export function Tabs({
  value,
  defaultValue = '',
  onChange,
  orientation = 'horizontal',
  variant = 'underline',
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...rest
}: TabsProps) {
  const baseId = useId();
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const select = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return (
    <TabsContext.Provider value={{ baseId, value: currentValue, orientation, variant, select }}>
      <div
        {...rest}
        className={getTabsClasses(className)}
        data-orientation={orientation}
        data-variant={variant}
        data-size={size}
        data-full-width={fullWidth ? 'true' : undefined}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabListProps extends ComponentPropsWithRef<'div'> {
  /** Shows chevron scroll buttons automatically when tabs overflow (default `true`). */
  showScrollButtons?: boolean;
  /** Optional max height (useful for scrollable vertical tab lists). */
  maxHeight?: number | string;
}

export function TabList({
  showScrollButtons = true,
  maxHeight,
  className,
  children,
  ...rest
}: TabListProps) {
  const ctx = useContext(TabsContext);
  const listRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const isVertical = ctx?.orientation === 'vertical';

  const updateScrollState = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    if (isVertical) {
      setCanPrev(el.scrollTop > 1);
      setCanNext(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    } else {
      setCanPrev(el.scrollLeft > 1);
      setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }
  }, [isVertical]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    updateScrollState();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollState);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, children]);

  const scrollByStep = (dir: -1 | 1) => {
    const el = listRef.current;
    if (!el) return;
    const step = isVertical ? Math.max(120, el.clientHeight * 0.6) : Math.max(160, el.clientWidth * 0.6);
    el.scrollBy({
      top: isVertical ? dir * step : 0,
      left: isVertical ? 0 : dir * step,
      behavior: 'smooth',
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const el = listRef.current;
    if (!el) return;
    const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
    if (![prevKey, nextKey, 'Home', 'End'].includes(event.key)) return;

    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    if (tabs.length === 0) return;

    const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    let nextIdx = currentIdx;
    if (event.key === nextKey) nextIdx = (currentIdx + 1) % tabs.length;
    else if (event.key === prevKey) nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = tabs.length - 1;

    event.preventDefault();
    const nextTab = tabs[nextIdx];
    nextTab?.focus();
    nextTab?.click();
    nextTab?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  };

  return (
    <div
      className="bw-tabs__bar"
      style={maxHeight !== undefined ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } : undefined}
    >
      {showScrollButtons && canPrev && (
        <button
          type="button"
          className="bw-tabs__scroll-btn"
          aria-label={isVertical ? 'Scroll tabs up' : 'Scroll tabs left'}
          onClick={() => scrollByStep(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {isVertical ? (
              <path d="m18 15-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      )}

      <div
        {...rest}
        ref={listRef}
        role="tablist"
        aria-orientation={ctx?.orientation ?? 'horizontal'}
        className={`bw-tabs__list ${className ?? ''}`.trim()}
        onScroll={updateScrollState}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>

      {showScrollButtons && canNext && (
        <button
          type="button"
          className="bw-tabs__scroll-btn"
          aria-label={isVertical ? 'Scroll tabs down' : 'Scroll tabs right'}
          onClick={() => scrollByStep(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {isVertical ? (
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      )}
    </div>
  );
}

export interface TabProps extends Omit<ComponentPropsWithRef<'button'>, 'value'> {
  value: string;
  icon?: ReactNode;
  end?: ReactNode;
}

export function Tab({
  value,
  icon,
  end,
  disabled = false,
  className,
  children,
  onClick,
  ...rest
}: TabProps) {
  const ctx = useContext(TabsContext);
  const isActive = ctx?.value === value;
  const tabId = `${ctx?.baseId ?? 'bw'}-tab-${value}`;
  const panelId = `${ctx?.baseId ?? 'bw'}-panel-${value}`;

  return (
    <button
      {...rest}
      id={tabId}
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-controls={panelId}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      className={getTabClasses(className)}
      data-active={isActive ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      onClick={(e) => {
        if (disabled) return;
        ctx?.select(value);
        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        onClick?.(e);
      }}
    >
      {icon != null && icon !== false && <span className="bw-tab__icon">{icon}</span>}
      <span className="bw-tab__label">{children}</span>
      {end != null && end !== false && <span className="bw-tab__end">{end}</span>}
    </button>
  );
}

export interface TabPanelProps extends ComponentPropsWithRef<'div'> {
  value: string;
}

export function TabPanel({ value, className, children, ...rest }: TabPanelProps) {
  const ctx = useContext(TabsContext);
  const isActive = ctx?.value === value;
  const tabId = `${ctx?.baseId ?? 'bw'}-tab-${value}`;
  const panelId = `${ctx?.baseId ?? 'bw'}-panel-${value}`;

  return (
    <div
      {...rest}
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      hidden={!isActive}
      tabIndex={0}
      className={`bw-tabs__panel ${className ?? ''}`.trim()}
    >
      {isActive ? children : null}
    </div>
  );
}
