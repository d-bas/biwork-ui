import { useMemo, useState, type ComponentPropsWithRef } from 'react';
import {
  clampPage,
  getPaginationClasses,
  getPaginationRange,
  getPaginationSummary,
  type BiWorkSize,
  type PaginationColor,
  type PaginationVariant,
  type SelectOption,
} from '@biwork/core';
import { SelectField } from '../select-field/index.js';

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'onChange' | 'color'> {
  /** Controlled 1-based current page. */
  page?: number;
  /** Uncontrolled initial 1-based page. */
  defaultPage?: number;
  /** Explicit total number of pages (optional if `totalItems` is provided). */
  totalPages?: number;
  /** Total item count used for summary & computing `totalPages`. */
  totalItems?: number;
  /** Items per page (default `10`). */
  pageSize?: number;
  /** Options rendered when `showPageSize` is `true`. */
  pageSizeOptions?: ReadonlyArray<number>;
  showPageSize?: boolean;
  onPageSizeChange?: (pageSize: number) => void;
  showSummary?: boolean;
  showFirstLast?: boolean;
  compact?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  variant?: PaginationVariant;
  color?: PaginationColor;
  size?: BiWorkSize;
  disabled?: boolean;
  onChange?: (page: number) => void;
}

export function Pagination({
  page,
  defaultPage = 1,
  totalPages,
  totalItems,
  pageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  showPageSize = false,
  onPageSizeChange,
  showSummary = false,
  showFirstLast = false,
  compact = false,
  siblingCount = 1,
  boundaryCount = 1,
  variant = 'default',
  color = 'primary',
  size = 'md',
  disabled = false,
  onChange,
  className,
  'aria-label': ariaLabel = 'Pagination',
  ...rest
}: PaginationProps) {
  const isControlled = page !== undefined;
  const [internalPage, setInternalPage] = useState(defaultPage);

  const summary =
    totalItems !== undefined ? getPaginationSummary(isControlled ? page : internalPage, pageSize, totalItems) : null;

  const resolvedTotalPages = Math.max(1, totalPages ?? summary?.totalPages ?? 1);
  const currentPage = clampPage(isControlled ? page : internalPage, resolvedTotalPages);

  const tokens = useMemo(
    () => getPaginationRange({ page: currentPage, totalPages: resolvedTotalPages, siblingCount, boundaryCount }),
    [currentPage, resolvedTotalPages, siblingCount, boundaryCount],
  );

  const sizeOptions = useMemo<SelectOption<number>[]>(
    () => pageSizeOptions.map((n) => ({ value: n, label: String(n) })),
    [pageSizeOptions],
  );

  const goTo = (nextPage: number) => {
    if (disabled) return;
    const clamped = clampPage(nextPage, resolvedTotalPages);
    if (clamped === currentPage) return;
    if (!isControlled) setInternalPage(clamped);
    onChange?.(clamped);
  };

  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      className={getPaginationClasses(className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
    >
      {showSummary && summary && (
        <span className="bw-pagination__summary">
          {summary.from}–{summary.to} of {totalItems}
        </span>
      )}

      <div className="bw-pagination__controls">
        {showFirstLast && (
          <button
            type="button"
            className="bw-pagination__btn"
            aria-label="First page"
            disabled={disabled || currentPage <= 1}
            onClick={() => goTo(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <button
          type="button"
          className="bw-pagination__btn"
          aria-label="Previous page"
          disabled={disabled || currentPage <= 1}
          onClick={() => goTo(currentPage - 1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {compact ? (
          <span className="bw-pagination__compact-label">
            {currentPage} / {resolvedTotalPages}
          </span>
        ) : (
          tokens.map((token, idx) =>
            token === 'ellipsis' ? (
              <span key={`e-${idx}`} className="bw-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={token}
                type="button"
                className="bw-pagination__btn"
                aria-current={token === currentPage ? 'page' : undefined}
                aria-label={`Page ${token}`}
                data-active={token === currentPage ? 'true' : undefined}
                disabled={disabled}
                onClick={() => goTo(token)}
              >
                {token}
              </button>
            ),
          )
        )}

        <button
          type="button"
          className="bw-pagination__btn"
          aria-label="Next page"
          disabled={disabled || currentPage >= resolvedTotalPages}
          onClick={() => goTo(currentPage + 1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {showFirstLast && (
          <button
            type="button"
            className="bw-pagination__btn"
            aria-label="Last page"
            disabled={disabled || currentPage >= resolvedTotalPages}
            onClick={() => goTo(resolvedTotalPages)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="m6 17 5-5-5-5M13 17l5-5-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      {showPageSize && (
        <div className="bw-pagination__page-size">
          <span>Rows:</span>
          <div className="bw-pagination__page-size-select">
            <SelectField<number>
              size="sm"
              clearable={false}
              options={sizeOptions}
              value={pageSize}
              disabled={disabled}
              onChange={(next) => {
                if (next != null) onPageSizeChange?.(next);
              }}
            />
          </div>
        </div>
      )}
    </nav>
  );
}
