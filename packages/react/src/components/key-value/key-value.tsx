import { createContext, useContext, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import {
  getKeyValueClasses,
  getKeyValueGroupClasses,
  type BiWorkSize,
  type KeyValueColumns,
  type KeyValueGroupVariant,
  type KeyValueOrientation,
} from '@biwork/core';

interface KeyValueGroupContextValue {
  orientation: KeyValueOrientation;
}

const KeyValueGroupContext = createContext<KeyValueGroupContextValue | null>(null);

export interface KeyValueGroupProps extends ComponentPropsWithRef<'dl'> {
  /** Number of grid columns (`1 | 2 | 3 | 4 | 'auto'`). */
  columns?: KeyValueColumns;
  orientation?: KeyValueOrientation;
  variant?: KeyValueGroupVariant;
  size?: BiWorkSize;
  /** Draws horizontal dividers between items (great for 1-column horizontal lists). */
  dividers?: boolean;
  /** Compact spacing without divider lines (ideal for horizontal form rows). */
  compact?: boolean;
  /** Fixed key column width for `orientation="horizontal"` (default `"9rem"`). */
  keyWidth?: string;
}

export function KeyValueGroup({
  columns = 2,
  orientation = 'vertical',
  variant = 'plain',
  size = 'md',
  dividers = false,
  compact = false,
  keyWidth,
  className,
  style,
  children,
  ...rest
}: KeyValueGroupProps) {
  const resolvedStyle: CSSProperties | undefined = keyWidth
    ? { ...style, ['--bw-kv-key-width' as string]: keyWidth }
    : style;

  return (
    <KeyValueGroupContext.Provider value={{ orientation }}>
      <dl
        {...rest}
        className={getKeyValueGroupClasses(className)}
        data-columns={String(columns)}
        data-variant={variant}
        data-size={size}
        data-dividers={dividers ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        style={resolvedStyle}
      >
        {children}
      </dl>
    </KeyValueGroupContext.Provider>
  );
}

export interface KeyValueProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Key label text or node. */
  label: ReactNode;
  /** Optional icon rendered before the key label. */
  icon?: ReactNode;
  /** Overrides group orientation. */
  orientation?: KeyValueOrientation;
  /** Span across multiple grid columns inside `KeyValueGroup`. */
  colSpan?: number;
  /** Arbitrary value content (text, Status, Badge, Avatar, Chip, Button, etc.). */
  children?: ReactNode;
}

export function KeyValue({
  label,
  icon,
  orientation,
  colSpan,
  className,
  style,
  children,
  ...rest
}: KeyValueProps) {
  const group = useContext(KeyValueGroupContext);
  const resolvedOrientation = orientation ?? group?.orientation ?? 'vertical';
  const resolvedStyle: CSSProperties | undefined = colSpan
    ? { ...style, gridColumn: `span ${colSpan} / span ${colSpan}` }
    : style;

  return (
    <div
      {...rest}
      className={getKeyValueClasses(className)}
      data-orientation={resolvedOrientation}
      style={resolvedStyle}
    >
      <dt className="bw-kv__key">
        {icon != null && icon !== false && (
          <span className="bw-kv__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="bw-kv__key-text">{label}</span>
      </dt>
      <dd className="bw-kv__value">{children}</dd>
    </div>
  );
}
