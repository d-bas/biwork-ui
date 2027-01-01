import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';
import {
  getTableClasses,
  getTableWrapClasses,
  type TableAlign,
  type TableDensity,
  type TableVariant,
} from '@biwork/core';
import { Loading } from '../loading/index.js';

export interface TableProps extends ComponentPropsWithRef<'table'> {
  variant?: TableVariant;
  density?: TableDensity;
  striped?: boolean;
  hoverable?: boolean;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  loading?: boolean;
  containerClassName?: string;
  containerStyle?: CSSProperties;
  children?: ReactNode;
}

export function Table({
  variant = 'default',
  density = 'normal',
  striped = false,
  hoverable = true,
  stickyHeader = false,
  maxHeight,
  loading = false,
  containerClassName,
  containerStyle,
  className,
  children,
  ...rest
}: TableProps) {
  const wrapStyle: CSSProperties = {
    ...containerStyle,
    ...(maxHeight !== undefined
      ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }
      : {}),
  };

  return (
    <div
      className={getTableWrapClasses(containerClassName)}
      data-variant={variant}
      style={wrapStyle}
    >
      <table
        {...rest}
        className={getTableClasses(className)}
        data-variant={variant}
        data-density={density}
        data-striped={striped ? 'true' : undefined}
        data-hoverable={hoverable ? 'true' : undefined}
        data-sticky-header={stickyHeader ? 'true' : undefined}
      >
        {children}
      </table>

      {loading && (
        <div className="bw-table__loading-overlay" aria-live="polite" aria-busy="true">
          <Loading size="md" />
        </div>
      )}
    </div>
  );
}

export function TableHeader({ children, ...rest }: ComponentPropsWithRef<'thead'>) {
  return <thead {...rest}>{children}</thead>;
}

export function TableBody({ children, ...rest }: ComponentPropsWithRef<'tbody'>) {
  return <tbody {...rest}>{children}</tbody>;
}

export function TableFooter({ children, ...rest }: ComponentPropsWithRef<'tfoot'>) {
  return <tfoot {...rest}>{children}</tfoot>;
}

export interface TableRowProps extends ComponentPropsWithRef<'tr'> {
  selected?: boolean;
}

export function TableRow({ selected = false, children, ...rest }: TableRowProps) {
  return (
    <tr {...rest} data-selected={selected ? 'true' : undefined}>
      {children}
    </tr>
  );
}

export interface TableHeadProps extends Omit<ComponentPropsWithRef<'th'>, 'align'> {
  align?: TableAlign;
  /** Marks a narrow row-expand toggle column (no divider or gap with the next column). */
  expand?: boolean;
}

export function TableHead({ align, expand, children, ...rest }: TableHeadProps) {
  return (
    <th {...rest} data-align={align} data-expand={expand ? 'true' : undefined}>
      {children}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentPropsWithRef<'td'>, 'align'> {
  align?: TableAlign;
  /** Marks a narrow row-expand toggle column (no divider or gap with the next column). */
  expand?: boolean;
}

export function TableCell({ align, expand, children, ...rest }: TableCellProps) {
  return (
    <td {...rest} data-align={align} data-expand={expand ? 'true' : undefined}>
      {children}
    </td>
  );
}

export function TableCaption({ children, ...rest }: ComponentPropsWithRef<'caption'>) {
  return <caption {...rest}>{children}</caption>;
}
