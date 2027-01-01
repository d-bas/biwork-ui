import type { ComponentPropsWithRef, CSSProperties } from 'react';
import {
  getStatusDotClasses,
  resolveStatusDotSize,
  type StatusDotSize,
  type StatusDotTone,
} from '@biwork/core';

export interface StatusDotProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  /** Semantic color tone matching BiWork theme tokens. */
  tone?: StatusDotTone;
  /** Custom CSS color (hex, rgb, hsl, or CSS variable). Overrides `tone`. */
  color?: string;
  /** Preset size (`xs | sm | md | lg | xl`) or custom diameter in pixels. */
  size?: StatusDotSize | number;
  /** Animates a subtle live pulse ring around the dot. */
  pulse?: boolean;
  /** Adds a surface-colored outer ring for visibility over busy backgrounds. */
  ring?: boolean;
  /** Optional accessible label; when omitted, the dot is decorative (`aria-hidden`). */
  label?: string;
}

export function StatusDot({
  tone = 'neutral',
  color,
  size = 'md',
  pulse = false,
  ring = false,
  label,
  className,
  style,
  ...rest
}: StatusDotProps) {
  const { dataSize, cssSize } = resolveStatusDotSize(size);

  const inlineStyle: CSSProperties = {
    ...style,
    ...(cssSize ? ({ '--bw-status-dot-size': cssSize } as CSSProperties) : undefined),
    ...(color ? ({ '--bw-status-dot-color': color } as CSSProperties) : undefined),
  };

  return (
    <span
      {...rest}
      className={getStatusDotClasses(className)}
      data-tone={color ? undefined : tone}
      data-size={dataSize}
      data-pulse={pulse ? 'true' : undefined}
      data-ring={ring ? 'true' : undefined}
      style={inlineStyle}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
