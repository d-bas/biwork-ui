import { cn } from '../../utils/index.js';

export type IconSizeToken = 'auto' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconSize = IconSizeToken | number;

/**
 * Tabler Icons node tuple format (matches `@tabler/icons/tabler-nodes-outline.json`).
 * Example: `[['path', { d: 'M12 5v14' }]]`
 */
export type IconNodeElement = readonly [tag: string, attrs: Readonly<Record<string, string | number>>];
export type IconNode = ReadonlyArray<IconNodeElement>;

export interface IconBaseProps {
  /** Icon registered in the BiWork icon registry (e.g. `"search"`, `"eye"`). */
  name?: string;
  /** Semantic size token (default `"auto"` = `1em`, context-aware) or explicit pixel number. */
  size?: IconSize;
  /** SVG stroke width (default `1.75` matching the BiWork visual language). */
  strokeWidth?: number;
  /** Custom icon color (defaults to `currentColor`). */
  color?: string;
  /** Optically aligns the icon with inline text baseline. */
  inline?: boolean;
  /** Applies continuous rotation animation (useful for loading/refresh icons). */
  spin?: boolean;
  /** Accessible label. When provided, sets `role="img"` and `aria-label`; otherwise `aria-hidden="true"`. */
  label?: string;
}

export const DEFAULT_ICON_STROKE_WIDTH = 1.75;

const iconRegistry = new Map<string, IconNode>();

/** Registers a single icon node definition under a name. */
export function registerIcon(name: string, nodes: IconNode): void {
  iconRegistry.set(name, nodes);
}

/** Registers multiple icon node definitions at once (tree-shakeable registry). */
export function registerIcons(icons: Record<string, IconNode>): void {
  for (const [name, nodes] of Object.entries(icons)) {
    iconRegistry.set(name, nodes);
  }
}

/** Looks up a registered icon node definition by name. */
export function getIcon(name: string): IconNode | undefined {
  return iconRegistry.get(name);
}

/** Checks whether an icon name is registered. */
export function hasIcon(name: string): boolean {
  return iconRegistry.has(name);
}

/** Returns all currently registered icon names. */
export function getRegisteredIconNames(): string[] {
  return Array.from(iconRegistry.keys());
}

/** Clears the icon registry (useful for tests). */
export function clearIconRegistry(): void {
  iconRegistry.clear();
}

export function getIconClasses(extraClass?: string): string {
  return cn('bw-icon', extraClass);
}

export function isIconSizeToken(size: IconSize | undefined): size is IconSizeToken {
  return size === undefined || typeof size === 'string';
}

export function getIconDataAttributes(props: Pick<IconBaseProps, 'size' | 'inline' | 'spin'>) {
  const sizeAttr = isIconSizeToken(props.size) ? (props.size ?? 'auto') : undefined;
  return {
    'data-size': sizeAttr,
    'data-inline': props.inline ? 'true' : undefined,
    'data-spin': props.spin ? 'true' : undefined,
  } as const;
}

export function getIconInlineStyle(
  size: IconSize | undefined,
  color?: string,
): Record<string, string> | undefined {
  const style: Record<string, string> = {};
  if (typeof size === 'number') {
    style.width = `${size}px`;
    style.height = `${size}px`;
  }
  if (color) {
    style.color = color;
  }
  return Object.keys(style).length > 0 ? style : undefined;
}
