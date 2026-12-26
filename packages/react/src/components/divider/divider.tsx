import type { HTMLAttributes, ReactNode } from 'react';
import {
  getDividerClasses,
  type DividerAlign,
  type DividerOrientation,
  type DividerSpacing,
  type DividerTone,
  type DividerVariant,
} from '@biwork/core';

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: DividerOrientation;
  variant?: DividerVariant;
  tone?: DividerTone;
  spacing?: DividerSpacing;
  align?: DividerAlign;
  inset?: boolean;
  /** Decorative dividers are hidden from assistive technologies. */
  decorative?: boolean;
  children?: ReactNode;
}

export function Divider({
  orientation = 'horizontal',
  variant = 'solid',
  tone = 'subtle',
  spacing = 'none',
  align = 'center',
  inset = false,
  decorative = false,
  className,
  children,
  ...rest
}: DividerProps) {
  const hasLabel = orientation === 'horizontal' && children != null && children !== false;
  const classes = getDividerClasses(className);
  const a11yProps = decorative
    ? { 'aria-hidden': true as const }
    : {
        role: 'separator' as const,
        'aria-orientation': orientation === 'vertical' ? ('vertical' as const) : undefined,
      };

  if (hasLabel) {
    return (
      <div
        {...rest}
        {...a11yProps}
        className={classes}
        data-orientation="horizontal"
        data-variant={variant}
        data-tone={tone}
        data-spacing={spacing}
        data-align={align}
        data-inset={inset ? 'true' : undefined}
        data-has-label="true"
      >
        <span className="bw-divider__label">{children}</span>
      </div>
    );
  }

  if (orientation === 'vertical') {
    return (
      <span
        {...rest}
        {...a11yProps}
        className={classes}
        data-orientation="vertical"
        data-variant={variant}
        data-tone={tone}
        data-spacing={spacing}
        data-inset={inset ? 'true' : undefined}
      />
    );
  }

  return (
    <hr
      {...rest}
      {...a11yProps}
      className={classes}
      data-orientation="horizontal"
      data-variant={variant}
      data-tone={tone}
      data-spacing={spacing}
      data-inset={inset ? 'true' : undefined}
    />
  );
}
