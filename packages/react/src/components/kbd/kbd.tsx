import { Fragment, type ComponentPropsWithRef, type ReactNode } from 'react';
import {
  getKbdClasses,
  getKbdGroupClasses,
  parseShortcutKeys,
  type KbdSize,
  type KbdVariant,
} from '@biwork/core';

export interface KbdProps extends ComponentPropsWithRef<'kbd'> {
  size?: KbdSize;
  variant?: KbdVariant;
  children?: ReactNode;
}

export function Kbd({
  size = 'sm',
  variant = 'default',
  className,
  children,
  ...rest
}: KbdProps) {
  return (
    <kbd
      {...rest}
      className={getKbdClasses(className)}
      data-size={size}
      data-variant={variant}
    >
      {children}
    </kbd>
  );
}

export interface KbdGroupProps extends ComponentPropsWithRef<'span'> {
  /** Explicit list of key labels (e.g. `['Ctrl', 'Shift', 'P']`). */
  keys?: string[];
  /** Shortcut string parsed on `+` (e.g. `"Ctrl+D"`, `"⌘+K"`, `"Del"`). */
  shortcut?: string;
  /** Optional separator rendered between keys (e.g. `"+"`). */
  separator?: ReactNode;
  size?: KbdSize;
  variant?: KbdVariant;
  children?: ReactNode;
}

export function KbdGroup({
  keys,
  shortcut,
  separator,
  size = 'sm',
  variant = 'default',
  className,
  children,
  ...rest
}: KbdGroupProps) {
  const resolvedKeys = keys ?? (shortcut ? parseShortcutKeys(shortcut) : undefined);

  return (
    <span {...rest} className={getKbdGroupClasses(className)}>
      {resolvedKeys && resolvedKeys.length > 0
        ? resolvedKeys.map((key, idx) => (
            <Fragment key={`${key}-${idx}`}>
              {idx > 0 && separator != null && separator !== false && (
                <span className="bw-kbd-group__sep" aria-hidden="true">
                  {separator}
                </span>
              )}
              <Kbd size={size} variant={variant}>
                {key}
              </Kbd>
            </Fragment>
          ))
        : children}
    </span>
  );
}
