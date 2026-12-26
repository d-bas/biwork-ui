import {
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getListClasses,
  getListDividerClasses,
  getListItemClasses,
  getListStickyClasses,
  getListVerticalDividerClasses,
  type BiWorkSize,
  type ListStickyVariant,
  type ListVariant,
} from '@biwork/core';
import { Divider } from '../divider/index.js';

function isNestedInteractiveClick(event: MouseEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  const interactive = target.closest(
    'button, input, label, select, textarea, a, [role="switch"], [role="checkbox"], [role="radio"]',
  );
  return Boolean(interactive && interactive !== event.currentTarget);
}

export interface ListProps extends ComponentPropsWithRef<'div'> {
  variant?: ListVariant;
  size?: BiWorkSize;
  /** Automatically add horizontal hairline dividers between top-level items. */
  dividers?: boolean;
  /** Automatically add vertical hairline dividers between `start`, content, and `end` columns. */
  verticalDividers?: boolean;
  /** Constrain height and enable internal scrolling (activates sticky items/headers). */
  maxHeight?: number | string;
}

export function List({
  variant = 'default',
  size = 'md',
  dividers = false,
  verticalDividers = false,
  maxHeight,
  className,
  style,
  role = 'list',
  children,
  ...rest
}: ListProps) {
  const resolvedStyle: CSSProperties | undefined =
    maxHeight !== undefined
      ? {
          ...style,
          maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
        }
      : style;

  return (
    <div
      {...rest}
      role={role}
      className={getListClasses(className)}
      data-variant={variant}
      data-size={size}
      data-dividers={dividers ? 'true' : undefined}
      data-vertical-dividers={verticalDividers ? 'true' : undefined}
      data-scrollable={maxHeight !== undefined ? 'true' : undefined}
      style={resolvedStyle}
    >
      {children}
    </div>
  );
}

export interface ListItemProps
  extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'onClick'> {
  /** Any component/content rendered on the left (Icon, Checkbox, Radio, Switch, etc.). */
  start?: ReactNode;
  /** Any component/content rendered on the right (Switch, Badge, Button, Check icon, etc.). */
  end?: ReactNode;
  /** Primary item text (alternative to `children`). */
  title?: ReactNode;
  /** Secondary muted helper text below title. */
  description?: ReactNode;
  /** Collapsible nested list content. */
  nested?: ReactNode;
  /** Controlled expanded state for `nested`. */
  expanded?: boolean;
  /** Uncontrolled initial expanded state for `nested`. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Toggle `nested` when clicking anywhere on the row (default `true`). */
  expandOnClick?: boolean;
  clickable?: boolean;
  selected?: boolean;
  highlighted?: boolean;
  disabled?: boolean;
  /** Pin this item to the top while scrolling inside a bounded `List`. */
  sticky?: boolean;
  /** Force a bottom horizontal divider on this item. */
  divider?: boolean;
  /** Override vertical dividers between `start`, content, and `end` for this item. */
  verticalDividers?: boolean;
  /** Stretch item to `100%` height (used inside fixed-height `VirtualScroll` rows). */
  fill?: boolean;
  size?: BiWorkSize;
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
}

export function ListItem({
  start,
  end,
  title,
  description,
  nested,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  expandOnClick = true,
  clickable = false,
  selected = false,
  highlighted = false,
  disabled = false,
  sticky = false,
  divider = false,
  verticalDividers,
  fill = false,
  size,
  role = 'listitem',
  className,
  onClick,
  onKeyDown,
  children,
  ...rest
}: ListItemProps) {
  const hasNested = nested != null && nested !== false;
  const isControlled = expanded !== undefined;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = isControlled ? expanded : internalExpanded;
  const isInteractive = !disabled && (clickable || (hasNested && expandOnClick) || Boolean(onClick));

  const toggleExpanded = () => {
    if (disabled || !hasNested) return;
    const next = !isExpanded;
    if (!isControlled) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (isNestedInteractiveClick(event)) return;
    if (hasNested && expandOnClick) {
      toggleExpanded();
    }
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented || !isInteractive) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (hasNested && expandOnClick) {
        toggleExpanded();
      }
      onClick?.(event as unknown as MouseEvent<HTMLDivElement>);
    }
  };

  const row = (
    <div
      {...rest}
      role={role}
      tabIndex={isInteractive && rest.tabIndex === undefined ? 0 : rest.tabIndex}
      aria-disabled={disabled || undefined}
      aria-expanded={hasNested ? isExpanded : undefined}
      className={getListItemClasses(className)}
      data-size={size}
      data-clickable={isInteractive ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-highlighted={highlighted ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-sticky={sticky ? 'true' : undefined}
      data-divider={divider ? 'true' : undefined}
      data-vertical-dividers={verticalDividers ? 'true' : undefined}
      data-fill={fill ? 'true' : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {start != null && start !== false && (
        <span className="bw-list-item__start">{start}</span>
      )}

      <span className="bw-list-item__content">
        {title != null && title !== false ? (
          <>
            <span className="bw-list-item__title">{title}</span>
            {description != null && description !== false && (
              <span className="bw-list-item__description">{description}</span>
            )}
          </>
        ) : (
          children
        )}
      </span>

      {(end != null && end !== false) || hasNested ? (
        <span className="bw-list-item__end">
          {end}
          {hasNested && (
            <button
              type="button"
              className="bw-list-item__toggle"
              aria-label={isExpanded ? 'Collapse section' : 'Expand section'}
              aria-expanded={isExpanded}
              data-expanded={isExpanded ? 'true' : undefined}
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded();
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </span>
      ) : null}
    </div>
  );

  if (!hasNested) {
    return row;
  }

  return (
    <div className="bw-list-item-group">
      {row}
      <div
        className="bw-list-item__nested"
        data-expanded={isExpanded ? 'true' : undefined}
        aria-hidden={!isExpanded}
      >
        <div className="bw-list-item__nested-inner">
          <div className="bw-list-item__nested-body">{nested}</div>
        </div>
      </div>
    </div>
  );
}

export interface ListStickyHeaderProps extends ComponentPropsWithRef<'div'> {
  start?: ReactNode;
  end?: ReactNode;
  verticalDividers?: boolean;
  variant?: ListStickyVariant;
  fill?: boolean;
}

export function ListStickyHeader({
  start,
  end,
  verticalDividers,
  variant = 'header',
  fill = false,
  className,
  role = 'presentation',
  children,
  ...rest
}: ListStickyHeaderProps) {
  return (
    <div
      {...rest}
      role={role}
      className={getListStickyClasses(className)}
      data-variant={variant}
      data-vertical-dividers={verticalDividers ? 'true' : undefined}
      data-fill={fill ? 'true' : undefined}
    >
      {start != null && start !== false && (
        <span className="bw-list-sticky__start">{start}</span>
      )}
      <span className="bw-list-sticky__content">{children}</span>
      {end != null && end !== false && <span className="bw-list-sticky__end">{end}</span>}
    </div>
  );
}

export interface ListDividerProps extends ComponentPropsWithRef<'hr'> {
  inset?: boolean;
}

export function ListDivider({ inset = false, className, ...rest }: ListDividerProps) {
  return (
    <Divider
      {...rest}
      inset={inset}
      className={getListDividerClasses(className)}
    />
  );
}

export interface ListVerticalDividerProps extends ComponentPropsWithRef<'span'> {}

export function ListVerticalDivider({ className, ...rest }: ListVerticalDividerProps) {
  return (
    <Divider
      {...rest}
      orientation="vertical"
      decorative
      className={getListVerticalDividerClasses(className)}
    />
  );
}
