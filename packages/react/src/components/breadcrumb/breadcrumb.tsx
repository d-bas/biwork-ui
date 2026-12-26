import {
  Children,
  Fragment,
  isValidElement,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { getBreadcrumbClasses, type BiWorkSize } from '@biwork/core';

function DefaultSeparator() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface BreadcrumbProps extends ComponentPropsWithRef<'nav'> {
  /** Custom separator node/string between crumbs (default chevron `›`). */
  separator?: ReactNode;
  /** Maximum visible items before collapsing the middle into an expandable `…` button. */
  maxItems?: number;
  size?: BiWorkSize;
  children?: ReactNode;
}

export function Breadcrumb({
  separator,
  maxItems,
  size = 'md',
  className,
  'aria-label': ariaLabel = 'Breadcrumb',
  children,
  ...rest
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const items = Children.toArray(children).filter(isValidElement);
  const shouldCollapse = !expanded && maxItems !== undefined && maxItems >= 2 && items.length > maxItems;

  const visibleItems: Array<{ key: string; node: ReactNode }> = shouldCollapse
    ? [
        { key: 'first', node: items[0] },
        {
          key: 'ellipsis',
          node: (
            <button
              type="button"
              className="bw-breadcrumb__ellipsis"
              aria-label="Show full breadcrumb path"
              onClick={() => setExpanded(true)}
            >
              …
            </button>
          ),
        },
        ...items.slice(-(maxItems - 1)).map((node, idx) => ({
          key: `tail-${idx}`,
          node,
        })),
      ]
    : items.map((node, idx) => ({ key: `item-${idx}`, node }));

  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      className={getBreadcrumbClasses(className)}
      data-size={size}
    >
      <ol className="bw-breadcrumb__list">
        {visibleItems.map((entry, idx) => (
          <Fragment key={entry.key}>
            <li className="bw-breadcrumb__item">{entry.node}</li>
            {idx < visibleItems.length - 1 && (
              <li className="bw-breadcrumb__separator" aria-hidden="true">
                {separator ?? <DefaultSeparator />}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps {
  href?: string;
  icon?: ReactNode;
  current?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
  children?: ReactNode;
}

export function BreadcrumbItem({
  href,
  icon,
  current = false,
  onClick,
  className,
  children,
}: BreadcrumbItemProps) {
  const content = (
    <>
      {icon != null && icon !== false && (
        <span className="bw-breadcrumb__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="bw-breadcrumb__label">{children}</span>
    </>
  );

  if (current) {
    return (
      <span
        aria-current="page"
        className={`bw-breadcrumb__current ${className ?? ''}`.trim()}
      >
        {content}
      </span>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={`bw-breadcrumb__link ${className ?? ''}`.trim()}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={`bw-breadcrumb__link ${className ?? ''}`.trim()}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
