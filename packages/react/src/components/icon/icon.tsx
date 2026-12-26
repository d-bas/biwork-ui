import {
  createElement,
  type ComponentPropsWithRef,
  type ComponentType,
  type ReactNode,
} from 'react';
import {
  DEFAULT_ICON_STROKE_WIDTH,
  getIcon,
  getIconClasses,
  getIconDataAttributes,
  getIconInlineStyle,
  type IconBaseProps,
  type IconNode,
} from '@biwork/core';

export interface TablerIconComponentProps {
  size?: number | string;
  stroke?: number | string;
  color?: string;
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}

export type IconComponentType = ComponentType<TablerIconComponentProps>;

export interface IconProps
  extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color'>,
    IconBaseProps {
  /** Tabler React icon component (e.g. `IconSearch` from `@tabler/icons-react`). Tree-shakeable. */
  icon?: IconComponentType;
  /** Raw Tabler icon node array (matches `@tabler/icons/tabler-nodes-outline.json`). */
  nodes?: IconNode;
  /** Custom inline SVG child element. */
  children?: ReactNode;
}

function renderNodes(nodes: IconNode, strokeWidth: number) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {nodes.map(([tag, attrs], index) =>
        createElement(tag, {
          key: index,
          ...attrs,
        }),
      )}
    </svg>
  );
}

export function Icon({
  icon: IconComp,
  name,
  nodes,
  size = 'auto',
  strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
  color,
  inline = false,
  spin = false,
  label,
  className,
  style,
  children,
  ...rest
}: IconProps) {
  const resolvedNodes = nodes ?? (name ? getIcon(name) : undefined);
  const computedStyle = getIconInlineStyle(size, color);
  const mergedStyle = computedStyle || style ? { ...computedStyle, ...style } : undefined;
  const isDecorative = !label;

  return (
    <span
      {...rest}
      className={getIconClasses(className)}
      style={mergedStyle}
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : label}
      aria-hidden={isDecorative ? 'true' : undefined}
      {...getIconDataAttributes({ size, inline, spin })}
    >
      {IconComp ? (
        <IconComp size="100%" stroke={strokeWidth} color="currentColor" aria-hidden="true" />
      ) : resolvedNodes ? (
        renderNodes(resolvedNodes, strokeWidth)
      ) : (
        children
      )}
    </span>
  );
}
